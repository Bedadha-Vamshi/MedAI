package com.pharmacare.ai.service;

import com.pharmacare.ai.dto.AIChatRequestDTO;
import com.pharmacare.ai.dto.ConversationDTO;
import com.pharmacare.ai.entity.*;
import com.pharmacare.ai.exception.ResourceNotFoundException;
import com.pharmacare.ai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIServiceImpl implements AIService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CouponRepository couponRepository;
    private final OfferRepository offerRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final ConversationService conversationService;

    private static final String MEDICAL_DISCLAIMER = 
            "\n\n> ⚠️ **Medical Safety Disclaimer**: The information provided above is for educational and informational purposes only. It is *not* a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified physician or healthcare provider for diagnosis, emergencies, or prescription concerns.";

    @Override
    @Transactional
    public ConversationDTO processChat(String email, AIChatRequestDTO request) {
        User user = getUser(email);
        String prompt = request.getMessage().trim();

        // 1. Get or create conversation
        Conversation conversation;
        if (request.getConversationId() != null) {
            conversation = conversationRepository.findByIdAndUserId(request.getConversationId(), user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        } else {
            String title = prompt.length() > 30 ? prompt.substring(0, 27) + "..." : prompt;
            conversation = Conversation.builder()
                    .user(user)
                    .title(title)
                    .pinned(false)
                    .build();
            conversation = conversationRepository.save(conversation);
        }

        // 2. Save User Message
        Message userMsg = Message.builder()
                .conversation(conversation)
                .sender("USER")
                .content(prompt)
                .rating("NONE")
                .build();
        messageRepository.save(userMsg);
        if (conversation.getMessages() == null) {
            conversation.setMessages(new ArrayList<>());
        }
        conversation.getMessages().add(userMsg);

        // 3. Process Intent and Generate Response
        String aiResponse = handleIntent(prompt, user);

        // 4. Save AI Message
        Message aiMsg = Message.builder()
                .conversation(conversation)
                .sender("AI")
                .content(aiResponse)
                .rating("NONE")
                .build();
        messageRepository.save(aiMsg);
        conversation.getMessages().add(aiMsg);

        // Update conversation time
        conversation.setUpdatedAt(LocalDateTime.now());
        conversationRepository.save(conversation);

        return conversationService.toDTO(conversation);
    }

    private String handleIntent(String prompt, User user) {
        String lower = prompt.toLowerCase();

        // Multilingual detections
        boolean isHindi = lower.contains("namaste") || lower.contains("kaise") || lower.contains("hai") || lower.contains("kya");
        boolean isTelugu = lower.contains("namaskaram") || lower.contains("ela") || lower.contains("undhi") || lower.contains("enti");

        // Intent Matchers
        if (lower.contains("cart")) {
            return getCartAssistance(user, isHindi, isTelugu);
        }
        if (lower.contains("order") || lower.contains("track") || lower.contains("where is my")) {
            return getOrderTracking(user, isHindi, isTelugu);
        }
        if (lower.contains("prescription") || lower.contains("rx")) {
            return getPrescriptionStatus(user, isHindi, isTelugu);
        }
        if (lower.contains("coupon") || lower.contains("discount code")) {
            return getCouponRecommendations(isHindi, isTelugu);
        }
        if (lower.contains("offer") || lower.contains("deal") || lower.contains("banner")) {
            return getOfferSuggestions(isHindi, isTelugu);
        }
        if (lower.contains("compare") || lower.contains("versus") || lower.contains(" vs ")) {
            return handleComparison(prompt, isHindi, isTelugu);
        }
        if (lower.contains("alternative") || lower.contains("instead of") || lower.contains("replace")) {
            return handleAlternatives(prompt, isHindi, isTelugu);
        }
        if (lower.contains("interaction") || lower.contains("can i take") || lower.contains("together") || lower.contains("mix")) {
            return checkDrugInteractions(prompt, isHindi, isTelugu);
        }
        if (lower.contains("fever") || lower.contains("cough") || lower.contains("headache") || lower.contains("cold") || lower.contains("pain")) {
            return handleSymptoms(prompt, isHindi, isTelugu);
        }

        // Default: Search catalog or FAQ response
        return handleSearchOrFaq(prompt, isHindi, isTelugu);
    }

    // ─── Intent implementation ───

    private String getCartAssistance(User user, boolean isHindi, boolean isTelugu) {
        Optional<Cart> cartOpt = cartRepository.findByUserId(user.getId());
        if (cartOpt.isEmpty() || cartOpt.get().getItems().isEmpty()) {
            return isHindi ? "आपका कार्ट वर्तमान में खाली है। आप स्टोर से दवाइयां जोड़ सकते हैं।"
                 : isTelugu ? "మీ కార్ట్ ప్రస్తుతం ఖాళీగా ఉంది. మీరు స్టోర్ నుండి మందులను జోడించవచ్చు."
                 : "Your cart is currently empty. Browse our catalog to add medicines.";
        }

        Cart cart = cartOpt.get();
        StringBuilder sb = new StringBuilder();
        sb.append(isHindi ? "आपके कार्ट में निम्नलिखित दवाएं हैं:\n\n"
                : isTelugu ? "మీ కార్ట్‌లో క్రింది మందులు ఉన్నాయి:\n\n"
                : "Here is what is currently in your cart:\n\n");

        for (CartItem item : cart.getItems()) {
            sb.append(String.format("- **%s** (%s) x %d = ₹%s\n", 
                item.getMedicine().getMedicineName(),
                item.getMedicine().getDosage() != null ? item.getMedicine().getDosage() : "N/A",
                item.getQuantity(),
                item.getSubtotal().toString()));
        }

        // Apply dynamic subtotal calculation
        BigDecimal total = cart.getItems().stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        sb.append(String.format("\n**Subtotal**: ₹%s", total.toString()));
        sb.append("\n\nWould you like me to help you apply a coupon at checkout?");
        return sb.toString();
    }

    private String getOrderTracking(User user, boolean isHindi, boolean isTelugu) {
        List<Order> orders = orderRepository.findAll().stream()
                .filter(o -> o.getUser().getId().equals(user.getId()))
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .collect(Collectors.toList());

        if (orders.isEmpty()) {
            return isHindi ? "हमें आपका कोई पिछला ऑर्डर नहीं मिला।"
                 : isTelugu ? "మాకు మీ మునుపటి ఆర్డర్‌లు ఏవీ కనిపించలేదు."
                 : "I couldn't find any recent orders placed under your account.";
        }

        Order order = orders.get(0);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a");

        return String.format(
            "### Order Tracking Status\n\n" +
            "- **Order Number**: #%s\n" +
            "- **Date**: %s\n" +
            "- **Fulfillment Status**: `%s`\n" +
            "- **Payment Status**: `%s`\n" +
            "- **Delivery Address**: %s\n\n" +
            "You can track the live delivery timeline or download your invoice directly from your orders tab.",
            order.getOrderNumber(),
            order.getCreatedAt().format(fmt),
            order.getOrderStatus(),
            order.getPaymentStatus(),
            order.getShippingAddress()
        );
    }

    private String getPrescriptionStatus(User user, boolean isHindi, boolean isTelugu) {
        List<Prescription> prescriptions = prescriptionRepository.findAll().stream()
                .filter(p -> p.getUser().getId().equals(user.getId()))
                .sorted(Comparator.comparing(Prescription::getCreatedAt).reversed())
                .collect(Collectors.toList());

        if (prescriptions.isEmpty()) {
            return isHindi ? "आपने अभी तक कोई प्रिस्क्रिप्शन अपलोड नहीं किया है।"
                 : isTelugu ? "మీరు ఇంకా ఎటువంటి ప్రిస్క్రిప్షన్‌ను అప్‌లోడ్ చేయలేదు."
                 : "You have not uploaded any prescriptions yet. Prescriptions are required for ordering schedule Rx drugs.";
        }

        Prescription pres = prescriptions.get(0);
        return String.format(
            "### Prescription Review Status\n\n" +
            "- **Filename**: `%s`\n" +
            "- **Uploaded At**: %s\n" +
            "- **Verification Status**: **%s**\n" +
            "- **Remarks**: %s\n\n" +
            "Our pharmacists review uploaded prescriptions within 15-30 minutes.",
            pres.getFileName(),
            pres.getCreatedAt().format(DateTimeFormatter.ofPattern("dd-MMM-yyyy hh:mm a")),
            pres.getStatus(),
            pres.getRemarks() != null ? pres.getRemarks() : "None"
        );
    }

    private String getCouponRecommendations(boolean isHindi, boolean isTelugu) {
        List<Coupon> active = couponRepository.findAll().stream()
                .filter(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()))
                .collect(Collectors.toList());

        if (active.isEmpty()) {
            return "There are no discount coupons available right now.";
        }

        StringBuilder sb = new StringBuilder("### Recommended Coupons\n\n");
        for (Coupon c : active) {
            String rule = c.getDiscountType().equals("PERCENTAGE") ? c.getDiscountValue() + "% off" : "₹" + c.getDiscountValue() + " off";
            sb.append(String.format("- **%s**: %s. (Min order amount: ₹%s)\n", 
                c.getCouponCode(), c.getDescription() != null ? c.getDescription() : rule, c.getMinimumOrderAmount()));
        }
        return sb.toString();
    }

    private String getOfferSuggestions(boolean isHindi, boolean isTelugu) {
        List<Offer> active = offerRepository.findAll().stream()
                .filter(o -> "ACTIVE".equalsIgnoreCase(o.getStatus()))
                .collect(Collectors.toList());

        if (active.isEmpty()) {
            return "There are no active store campaigns running right now.";
        }

        StringBuilder sb = new StringBuilder("### Current Store Deals\n\n");
        for (Offer o : active) {
            sb.append(String.format("- **%s**: %s\n", o.getTitle(), o.getDescription()));
        }
        return sb.toString();
    }

    private String handleComparison(String prompt, boolean isHindi, boolean isTelugu) {
        // Extract medicine names roughly
        List<Medicine> meds = medicineRepository.findAll();
        List<Medicine> matched = new ArrayList<>();
        
        for (Medicine m : meds) {
            if (prompt.toLowerCase().contains(m.getMedicineName().toLowerCase())) {
                matched.add(m);
            }
        }

        if (matched.size() < 2) {
            return "To compare medicines, please specify at least two products currently present in our inventory (e.g., 'Compare Dolo and Crocin').";
        }

        StringBuilder sb = new StringBuilder("### Medicine Comparison\n\n");
        sb.append("| Feature | ").append(matched.get(0).getMedicineName()).append(" | ").append(matched.get(1).getMedicineName()).append(" |\n");
        sb.append("|---|---|---|\n");
        sb.append("| **Generic Name** | ").append(matched.get(0).getGenericName()).append(" | ").append(matched.get(1).getGenericName()).append(" |\n");
        sb.append("| **Manufacturer** | ").append(matched.get(0).getManufacturer()).append(" | ").append(matched.get(1).getManufacturer()).append(" |\n");
        sb.append("| **Dosage** | ").append(matched.get(0).getDosage()).append(" | ").append(matched.get(1).getDosage()).append(" |\n");
        sb.append("| **Price** | ₹").append(matched.get(0).getPrice()).append(" | ₹").append(matched.get(1).getPrice()).append(" |\n");
        sb.append("| **Rx Required** | ").append(matched.get(0).getPrescriptionRequired() ? "Yes" : "No").append(" | ").append(matched.get(1).getPrescriptionRequired() ? "Yes" : "No").append(" |\n");

        return sb.toString();
    }

    private String handleAlternatives(String prompt, boolean isHindi, boolean isTelugu) {
        List<Medicine> meds = medicineRepository.findAll();
        Medicine target = null;
        for (Medicine m : meds) {
            if (prompt.toLowerCase().contains(m.getMedicineName().toLowerCase())) {
                target = m;
                break;
            }
        }

        if (target == null) {
            return "Please mention the medicine name for which you need available alternatives.";
        }

        Category cat = target.getCategory();
        final Long targetId = target.getId();
        List<Medicine> alts = meds.stream()
                .filter(m -> m.getCategory().getId().equals(cat.getId()) && !m.getId().equals(targetId) && "ACTIVE".equalsIgnoreCase(m.getStatus()) && m.getStock() > 0)
                .limit(3)
                .collect(Collectors.toList());

        if (alts.isEmpty()) {
            return String.format("I couldn't find any alternative active medicines in the same category (**%s**) right now.", cat.getName());
        }

        StringBuilder sb = new StringBuilder(String.format("### Alternatives for %s (%s category):\n\n", target.getMedicineName(), cat.getName()));
        for (Medicine m : alts) {
            sb.append(String.format("- **%s**: manufactured by %s. Price: ₹%s (Stock: %d units left)\n", 
                m.getMedicineName(), m.getManufacturer(), m.getPrice().toString(), m.getStock()));
        }
        return sb.toString();
    }

    private String checkDrugInteractions(String prompt, boolean isHindi, boolean isTelugu) {
        // High-level educational rules for interactions
        boolean containsIbuprofen = prompt.toLowerCase().contains("ibuprofen");
        boolean containsAspirin = prompt.toLowerCase().contains("aspirin");
        boolean containsParacetamol = prompt.toLowerCase().contains("paracetamol") || prompt.toLowerCase().contains("dolo") || prompt.toLowerCase().contains("crocin");
        boolean containsAlcohol = prompt.toLowerCase().contains("alcohol") || prompt.toLowerCase().contains("beer") || prompt.toLowerCase().contains("wine");

        StringBuilder sb = new StringBuilder("### Drug Interaction Assessment\n\n");

        if (containsIbuprofen && containsAspirin) {
            sb.append("⚠️ **Moderate Risk**: Taking **Ibuprofen** and **Aspirin** together increases the risk of stomach ulcers, bleeding, and kidney irritation because both belong to NSAID family. Avoid combining without supervision.");
        } else if (containsParacetamol && containsAlcohol) {
            sb.append("⚠️ **High Risk**: Combining **Paracetamol** with **Alcohol** significantly increases the risk of hepatotoxicity (liver damage). Avoid this combination.");
        } else if (containsIbuprofen && containsParacetamol) {
            sb.append("ℹ️ **Informational**: **Paracetamol** (Acetaminophen) and **Ibuprofen** have different mechanisms of action. Under medical supervision, they are sometimes rotated or taken together for severe pain or fever, but you must strictly follow recommended dosage limits to prevent liver and kidney stress.");
        } else {
            sb.append("I don't detect standard critical interactions in your query. However, always consult a pharmacist or doctor before combining multiple medicines or supplements.");
        }

        sb.append(MEDICAL_DISCLAIMER);
        return sb.toString();
    }

    private String handleSymptoms(String prompt, boolean isHindi, boolean isTelugu) {
        StringBuilder sb = new StringBuilder("### Symptom Support Information\n\n");
        sb.append("For general symptoms:\n");

        if (prompt.toLowerCase().contains("fever") || prompt.toLowerCase().contains("headache")) {
            sb.append("- Common over-the-counter (OTC) antipyretics and analgesics include **Paracetamol** or **Ibuprofen** to manage mild pain or fever.\n");
        }
        if (prompt.toLowerCase().contains("cold") || prompt.toLowerCase().contains("cough")) {
            sb.append("- Decongestants, saline nasal drops, or cough syrups are common options. Ensure you get plenty of rest and stay hydrated.\n");
        }

        sb.append("\n**Recommended Steps**:\n");
        sb.append("1. Keep track of your temperature.\n");
        sb.append("2. Consult a physician if symptoms persist for more than 3 days.");
        
        sb.append(MEDICAL_DISCLAIMER);
        return sb.toString();
    }

    private String handleSearchOrFaq(String prompt, boolean isHindi, boolean isTelugu) {
        List<Medicine> meds = medicineRepository.findAll();
        List<Medicine> matched = new ArrayList<>();
        
        for (Medicine m : meds) {
            if (prompt.toLowerCase().contains(m.getMedicineName().toLowerCase()) || 
                (m.getGenericName() != null && prompt.toLowerCase().contains(m.getGenericName().toLowerCase()))) {
                matched.add(m);
            }
        }

        if (matched.isEmpty()) {
            return isHindi ? "नमस्ते! मैं आपका फार्माकेयर एआई सहायक हूँ। क्या मैं आपकी कार्ट, ऑर्डर, मेडिसिन खोज, या ड्रग इंटरेक्शन देखने में मदद कर सकता हूँ?"
                 : isTelugu ? "నమస్కారం! నేను మీ ఫార్మాకేర్ AI సహాయకుడిని. మీ కార్ట్, ఆర్డర్లు, మందుల శోధన లేదా డ్రగ్ ఇంటరాక్షన్ తనిఖీ చేయడంలో సహాయం కావాలా?"
                 : "Hello! I am your PharmaCare AI Pharmacy Assistant. I can check your cart, track live orders, inspect prescription verifications, compare medicines, recommend coupons, or verify drug interactions. How can I help you today?";
        }

        // Return details of first match
        Medicine m = matched.get(0);
        return String.format(
            "### %s (%s)\n\n" +
            "- **Generic name**: %s\n" +
            "- **Category**: %s\n" +
            "- **Manufacturer**: %s\n" +
            "- **Dosage format**: %s\n" +
            "- **Price**: ₹%s\n" +
            "- **Inventory status**: %s (%d left)\n" +
            "- **Rx prescription required**: %s\n\n" +
            "Description: %s",
            m.getMedicineName(), m.getDosage() != null ? m.getDosage() : "N/A",
            m.getGenericName(), m.getCategory().getName(), m.getManufacturer(),
            m.getDosage(), m.getPrice().toString(),
            m.getStock() > 0 ? "In Stock" : "Out of Stock", m.getStock(),
            m.getPrescriptionRequired() ? "Yes (Rx Required)" : "No",
            m.getDescription()
        ) + MEDICAL_DISCLAIMER;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
