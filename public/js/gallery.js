const box = document.getElementById("lightbox");
if (box) {
    const items = [...document.querySelectorAll("#gallery .frame")];
    let i = 0;
    const show = n => {
        i = (n + items.length) % items.length;
        const img = items[i].querySelector("img");
        box.querySelector("img").src = img.src;
        box.querySelector("img").alt = img.alt;
        box.querySelector("h2").textContent = items[i].dataset.title;
        box.querySelector("p").textContent = items[i].dataset.text;
        const link = document.getElementById("lightbox-link");
        link.href = items[i].dataset.link || "#";
        link.hidden = !items[i].dataset.link;
    };
    items.forEach((el, n) => el.addEventListener("click", () => { show(n); box.showModal(); }));
    box.addEventListener("click", e => {
        if (e.target === box || e.target.dataset.close !== undefined) box.close();
        if (e.target.dataset.step) show(i + Number(e.target.dataset.step));
    });
    box.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") show(i - 1);
        if (e.key === "ArrowRight") show(i + 1);
    });
}
