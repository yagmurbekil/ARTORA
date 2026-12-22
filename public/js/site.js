const NS = "http://www.w3.org/2000/svg";
const texDefs = { mottle: '<feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 -.3"/>',
                  grain:  '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .7 0"/>' };
const walls = [...document.querySelectorAll(".wall")];
walls.forEach((w, i) => Object.keys(texDefs).forEach(k => {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "tex " + k); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("preserveAspectRatio", "none");
  svg.innerHTML = `<filter id="tx-${k}-${i}" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">${texDefs[k]}</filter><rect filter="url(#tx-${k}-${i})"/>`;
  w.prepend(svg);
}));
function layoutTex() {
  walls.forEach(w => {
    const top = Math.round(w.getBoundingClientRect().top + scrollY), W = w.offsetWidth, H = w.offsetHeight;
    w.querySelectorAll(":scope > .tex").forEach(svg => {
      svg.setAttribute("viewBox", `0 ${top} ${W} ${H}`);
      const r = svg.querySelector("rect"), f = svg.querySelector("filter");
      [r, f].forEach(el => { el.setAttribute("x", 0); el.setAttribute("y", top); el.setAttribute("width", W); el.setAttribute("height", H); });
    });
  });
}
layoutTex();
let texT; addEventListener("resize", () => { clearTimeout(texT); texT = setTimeout(layoutTex, 200); });
