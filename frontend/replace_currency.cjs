const fs = require('fs');
const path = require('path');

const walk = (dir, done) => {
  let results = [];
  fs.readdir(dir, (err, list) => {
    if (err) return done(err);
    let i = 0;
    (function next() {
      let file = list[i++];
      if (!file) return done(null, results);
      file = path.resolve(dir, file);
      fs.stat(file, (err, stat) => {
        if (stat && stat.isDirectory()) {
          walk(file, (err, res) => {
            results = results.concat(res);
            next();
          });
        } else {
          if (file.endsWith('.jsx')) results.push(file);
          next();
        }
      });
    })();
  });
};

walk(path.join(__dirname, 'src'), (err, results) => {
  if (err) throw err;
  let count = 0;
  results.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // Pattern 1: ${parseFloat(X).toFixed(2)}
    content = content.replace(/\$\{parseFloat\((.*?)\)\.toFixed\(2\)\}/g, (match, p1) => {
      return `₹{(parseFloat(${p1}) * 83).toFixed(2)}`;
    });

    // Pattern 2: ₹{parseFloat(X).toFixed(2)}
    content = content.replace(/₹\{parseFloat\((.*?)\)\.toFixed\(2\)\}/g, (match, p1) => {
      // Don't multiply if it's already multiplied by 83
      if (p1.includes(' * 83')) return match;
      return `₹{(parseFloat(${p1}) * 83).toFixed(2)}`;
    });
    
    // Pattern 3: ₹{totalAmount.toFixed(2)}
    content = content.replace(/₹\{(.*?)\.toFixed\(2\)\}/g, (match, p1) => {
      if (p1.startsWith('parseFloat') || p1.includes(' * 83')) return match;
      return `₹{(${p1} * 83).toFixed(2)}`;
    });

    // Pattern 4: ${totalAmount.toFixed(2)}
    content = content.replace(/\$\{(.*?)\.toFixed\(2\)\}/g, (match, p1) => {
      if (p1.startsWith('parseFloat') || p1.includes(' * 83')) return match;
      return `₹{(${p1} * 83).toFixed(2)}`;
    });
    
    // AdminDashboard specific: prefix="₹" 
    // And some other places might just have `₹` or `$` hardcoded.
    // Let's just catch the main dynamic ones first.
    
    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      console.log(`Updated ${file}`);
      count++;
    }
  });
  console.log(`Total files updated: ${count}`);
});
