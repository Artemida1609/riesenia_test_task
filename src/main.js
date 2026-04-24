import "./assets/styles/import.scss";
import { html, render } from "lit-html";
import { router } from "./router.js";
import { loadData, logDataMode } from "./dataLoader.js";
import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { renderAssignmentPage } from "./pages/assignment.js";
import { renderSolutionPage } from "./pages/solution.js";

// Log current data mode
logDataMode();

/**
 * Render the entire application layout
 */
const renderLayout = (content) => {
    const app = document.querySelector("#app");

    const template = html`
        ${renderHeader()}
        <main class="l-page__main">${content}</main>
        ${renderFooter()}
    `;

    render(template, app);
};

/**
 * Route handlers
 */
const showAssignmentPage = () => {
    const pageContent = renderAssignmentPage();
    renderLayout(pageContent);
};

const showSolutionPage = async () => {
    // Show loading state
    renderLayout(html`<div class="l-solution">Loading...</div>`);

    try {
        const data = await loadData();

        const rerender = () => {
            const pageContent = renderSolutionPage(data, rerender);
            renderLayout(pageContent);
        };

        rerender();
    } catch (error) {
        renderLayout(html`<div class="l-solution">Error loading data: ${error.message}</div>`);
    }
};

/**
 * Initialize application
 */
const init = () => {
    // Register routes
    router.addRoute("/", showAssignmentPage);
    router.addRoute("/solution", showSolutionPage);

    // Initialize router
    router.init();
};

// Start the application
init();
