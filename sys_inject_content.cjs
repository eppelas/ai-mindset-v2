const fs = require('fs');

const v1 = fs.readFileSync('src/components/LabW26Page.tsx', 'utf8');
let v3 = fs.readFileSync('src/components/LabW26PageV3.tsx', 'utf8');

// 1. Extract missing dependencies (Arrays/Constants) from V1
const extractVar = (str, startStr, endStr) => {
    const s = str.indexOf(startStr);
    if (s === -1) return '';
    const e = str.indexOf(endStr, s);
    if (e === -1) return '';
    return str.substring(s, e + endStr.length) + '\n';
};

const asciiArt = extractVar(v1, 'const AsciiArt = [', '];');
// For feedbackData we search for the end of the array manually since the next thing is visibleFeedback
const fdStart = v1.indexOf('const feedbackData = [');
const fdEnd = v1.indexOf('  const visibleFeedback =');
const feedbackData = v1.substring(fdStart, fdEnd);

const visibleFeedbackStart = v1.indexOf('  const visibleFeedback =');
const visibleFeedbackEnd = v1.indexOf('  const pricingPlans =');
const visibleFeedback = v1.substring(visibleFeedbackStart, visibleFeedbackEnd);

const ppStart = v1.indexOf('const pricingPlans = [');
const ppEndMatch = 'desc: \'индивидуальный маршрут внедрения\',';
const ppEnd = v1.indexOf('];', v1.indexOf(ppEndMatch)) + 2;
const pricingPlans = v1.substring(ppStart, ppEnd) + '\n';

// 2. Extract the actual JSX sections from V1
const jsxStart = v1.indexOf('<div id="philosophy"');
const jsxEnd = v1.indexOf('<CookieConsent />');
if (jsxStart === -1 || jsxEnd === -1) {
    console.error("Could not findJSX boundaries in V1");
    process.exit(1);
}
const jsxContent = v1.substring(jsxStart, jsxEnd);

// 3. Inject into V3
// A) Imports
if (!v3.includes('AnimatePresence')) {
    v3 = v3.replace("import React", "import React, { useState, useEffect, useRef } from 'react';\nimport { motion, AnimatePresence } from 'motion/react';\n//");
}
if (!v3.includes('AsciiArt')) {
    const iconsMatch = "from 'lucide-react';";
    v3 = v3.replace(iconsMatch, iconsMatch + '\n\n' + asciiArt);
}

// B) Variables inside the component
if (!v3.includes('pricingPlans')) {
    const target = "const [isMobile, setIsMobile] = useState(false);";
    v3 = v3.replace(target, target + '\n\n' + feedbackData + visibleFeedback + pricingPlans);
}

// C) JSX Content
if (!v3.includes('id="philosophy"')) {
    v3 = v3.replace('<CookieConsent />', jsxContent + '\n      <CookieConsent />');
}

fs.writeFileSync('src/components/LabW26PageV3.tsx', v3);
console.log('Successfully injected content and dependencies cleanly.');
