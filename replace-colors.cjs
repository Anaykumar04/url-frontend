const fs = require('fs');

const replaceColors = (file) => {
  let c = fs.readFileSync(file, 'utf8');
  
  // Backgrounds
  c = c.replaceAll('bg-[#050816]', 'bg-slate-50');
  c = c.replaceAll('bg-[#030612]', 'bg-white');
  c = c.replaceAll('bg-[#02040a]', 'bg-slate-100');
  c = c.replaceAll('bg-slate-900', 'bg-slate-100');
  c = c.replaceAll('bg-slate-950', 'bg-slate-50');
  c = c.replaceAll('bg-white/5', 'bg-slate-50');
  c = c.replaceAll('bg-white/10', 'bg-slate-100');
  c = c.replaceAll('hover:bg-white/5', 'hover:bg-slate-100');
  
  // Text Colors
  c = c.replaceAll('text-slate-500', 'text-slate-400');
  c = c.replaceAll('text-slate-400', 'text-slate-500');
  c = c.replaceAll('text-slate-300', 'text-slate-700');
  c = c.replaceAll('text-white', 'text-slate-900');
  c = c.replaceAll('hover:text-white', 'hover:text-slate-900');
  
  // Borders and Rings
  c = c.replaceAll('border-white/5', 'border-slate-200');
  c = c.replaceAll('border-white/10', 'border-slate-200');
  c = c.replaceAll('border-white/20', 'border-slate-300');
  c = c.replaceAll('ring-white/10', 'ring-slate-200');
  c = c.replaceAll('divide-white/5', 'divide-slate-200');
  
  fs.writeFileSync(file, c);
};

replaceColors('src/components/LandingPage.tsx');
replaceColors('src/components/Dashboard.tsx');
