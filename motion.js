// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // From above: along the hall, stuck in the corner, round it, wrong door
  function scene(p) {
    const K = [[0, 230, 690, 90], [0.24, 230, 400, 90], [0.32, 232, 300, 84], [0.4, 236, 320, 70], [0.48, 240, 290, 76], [0.56, 262, 290, 40], [0.63, 262, 300, 56], [0.72, 292, 262, 14], [0.78, 330, 250, 0], [0.88, 420, 250, 0], [1, 420, 250, 0]];
    let i = 0; while (i < K.length - 2 && p >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], t = Math.min(1, (p - A[0]) / (B[0] - A[0])), e = t * t * (3 - 2 * t), v = (n) => A[n] + (B[n] - A[n]) * e, j = p > 0.3 && p < 0.68 ? Math.sin(p * 500) * 2 : 0;
    const x = v(1), y = v(2), r = v(3); $("sf").setAttribute("transform", `translate(${x + j} ${y}) rotate(${r}) scale(.96)`); $("m1").setAttribute("transform", `translate(${-164} ${Math.sin(p * 80) * 5})`); $("m2").setAttribute("transform", `translate(${164} ${Math.cos(p * 80) * 5})`);
    $("bt").textContent = p < 0.12 ? "Lift!" : p < 0.24 ? "Easy" : p < 0.33 ? "Stop!" : p < 0.42 ? "My left" : p < 0.5 ? "Down!" : p < 0.58 ? "Up?" : p < 0.66 ? "Turn!" : p < 0.78 ? "Yes!" : p < 0.9 ? "Tea?" : "Oh"; $("bb").setAttribute("transform", `translate(${p > 0.9 ? 420 : 380} 96)`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
