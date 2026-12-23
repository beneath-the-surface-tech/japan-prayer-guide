import "@testing-library/jest-dom/extend-expect"

// Tests of the lint rules run without a browser window
if (typeof window !== "undefined") {
    window.matchMedia =
        window.matchMedia ||
        function () {
            return {
                matches: false,
                addListener: function () {},
                removeListener: function () {},
            }
        }
}
