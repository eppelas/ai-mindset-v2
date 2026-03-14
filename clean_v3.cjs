const fs = require('fs');

let v3 = fs.readFileSync('src/components/LabW26PageV3.tsx', 'utf8');

// 1. Remove duplicate imports and broken arrays that got injected before the real function.
// We know the main function starts with "export default function LabW26PageV3() {"
// Right before it should be the SlashDivider component.
// Everything between the first SlashDivider and the final export default function is garbage that was injected.

const firstSlashDividerStart = v3.indexOf('const SlashDivider');
const mainFunctionStart = v3.lastIndexOf('export default function LabW26PageV3() {');

if (firstSlashDividerStart !== -1 && mainFunctionStart !== -1 && mainFunctionStart > firstSlashDividerStart + 500) {
    // There is a huge gap of injected garbage.
    const cleanSlashDivider = `const SlashDivider = () => (
  <div className="w-full overflow-hidden whitespace-nowrap text-[10px] opacity-10 py-4 select-none">
    {Array(200).fill("/").join("")}
  </div>
);

`;
    v3 = v3.substring(0, firstSlashDividerStart) + cleanSlashDivider + v3.substring(mainFunctionStart);
}

// 2. Ensure imports are correct exactly once.
if (!v3.includes('from \'motion/react\'')) {
    v3 = v3.replace("import React", "import React, { useState, useEffect, useRef } from 'react';\nimport { motion, AnimatePresence } from 'motion/react';\n//");
}

// 3. Inject AsciiArt if missing
const v1 = fs.readFileSync('src/components/LabW26Page.tsx', 'utf8');
const asciiStart = v1.indexOf('const AsciiArt = [');
const asciiEnd = v1.indexOf(']', asciiStart) + 1;
const asciiStr = v1.substring(asciiStart, asciiEnd) + ';';

if (!v3.includes('const AsciiArt = [')) {
    v3 = v3.replace('const AI_MINDSET_LOGO_MAP', asciiStr + '\n\nconst AI_MINDSET_LOGO_MAP');
}

// 4. Inject feedbackData and pricingPlans into the top of the component
const feedStart = v1.indexOf('const feedbackData = [');
const feedEnd = v1.indexOf('  const pricingPlans = ['); // captures feedbackData and visibleFeedback
const feedStr = v1.substring(feedStart, feedEnd);

const pricingStart = v1.indexOf('const pricingPlans = [');
const pricingEnd = v1.indexOf('];', v1.indexOf('desc: \'индивидуальный маршрут', pricingStart)) + 2;
const pricingStr = v1.substring(pricingStart, pricingEnd);

if (!v3.includes('const pricingPlans = [')) {
    const insertTarget = "const [flippedPricing, setFlippedPricing] = useState<Record<string, boolean>>({});";
    v3 = v3.replace(insertTarget, insertTarget + '\n\n' + feedStr + '\n' + pricingStr + '\n');
}

// Write it back
fs.writeFileSync('src/components/LabW26PageV3.tsx', v3);
console.log('Cleaned up V3 and injected dependencies correctly.');
