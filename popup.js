// A precise list of elements that actually contain readable text
const textSelectors = 'p, h1, h2, h3, h4, h5, h6, span, a, li, b, i, td, th, label, dt, dd, strong, em';

// --- APPLY BUTTON LOGIC ---
document.getElementById("applyBtn").addEventListener("click", async () => {
  const color = document.getElementById("colorPicker").value;
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Safety Check: Avoid system pages
  if (tab.url.startsWith("chrome://") || tab.url.startsWith("edge://")) {
    alert("For security, Chrome prevents modifying system pages.");
    return;
  }

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (bgColor, selectors) => {
      // 1. Calculate Contrast (YIQ Formula)
      const getContrastYIQ = (hex) => {
        hex = hex.replace("#", "");
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
        return (yiq >= 128) ? 'black' : 'white';
      };

      const textColor = getContrastYIQ(bgColor);

      // 2. Apply Background to the main containers
      document.body.style.setProperty('background-color', bgColor, 'important');
      document.documentElement.style.setProperty('background-color', bgColor, 'important');

      // 3. Selective Targeting: Apply text color only to specific text tags
      // This stops those "black boxes" from appearing on layout containers
      const elements = document.querySelectorAll(selectors);
      elements.forEach(el => {
        el.style.setProperty('color', textColor, 'important');
      });
    },
    args: [color, textSelectors]
  });
});

// --- RESET BUTTON LOGIC ---
document.getElementById("resetBtn").addEventListener("click", async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (tab.url.startsWith("chrome://") || tab.url.startsWith("edge://")) return;

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (selectors) => {
      document.body.style.backgroundColor = "";
      document.documentElement.style.backgroundColor = "";
      
      const elements = document.querySelectorAll(selectors);
      elements.forEach(el => {
        el.style.color = "";
      });
    },
    args: [textSelectors]
  });
});