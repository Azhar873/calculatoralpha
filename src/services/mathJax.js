let mathJaxPromise;

export function loadMathJax() {
  if (window.MathJax?.typesetPromise) {
    return Promise.resolve(window.MathJax);
  }
  if (mathJaxPromise) return mathJaxPromise;

  window.MathJax = {
    tex: {
      inlineMath: [["\\(", "\\)"]],
      displayMath: [["\\[", "\\]"]],
    },
    startup: { typeset: false },
  };

  mathJaxPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js";
    script.async = true;
    script.onload = () => resolve(window.MathJax);
    script.onerror = () => {
      mathJaxPromise = null;
      script.remove();
      reject(new Error("Unable to load MathJax"));
    };
    document.head.appendChild(script);
  });

  return mathJaxPromise;
}
