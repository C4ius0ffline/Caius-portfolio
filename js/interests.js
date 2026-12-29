// Keep every character card on the same horizontal side
document.addEventListener("DOMContentLoaded", () => {
    const characters = document.querySelectorAll(".character");
    let activeCard = null;

    characters.forEach((card) => {
        ["touchstart", "pointerdown", "wheel"].forEach((type) => {
            card.addEventListener(
                type,
                () => {
                    activeCard = card;
                },
                { passive: true }
            );
        });

        card.addEventListener("scroll", () => {
            if (card !== activeCard) {
                return;
            }

            const side = Math.round(card.scrollLeft / card.clientWidth);

            characters.forEach((other) => {
                if (other !== card) {
                    other.scrollLeft = side * other.clientWidth;
                }
            });
        });
    });
});