import { html } from "lit-html";

export const renderSuccessKosik = ({ onClose, type = "success", count = 1, maxCount = 10 }) => {
    const isWarning = type === "warning";
    const title = isWarning ? "Dosiahli ste maximálne množstvo" : "Pridané do košíka!";
    const message = isWarning
        ? `Nie je možné pridať viac ako ${maxCount} ks jedného produktu.`
        : `Do košíka bolo pridané ${count} ks produktu.`;

    return html`
        <div
            class="c-success-kosik ${isWarning ? "c-success-kosik--warning" : ""}"
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            <button
                class="c-success-kosik__button"
                @click=${onClose}
                aria-label="Zavrieť notifikáciu"
            >
                <svg
                    width="17"
                    height="17"
                    viewBox="0 0 17 17"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M16.0128 14.8631C16.0883 14.9386 16.1482 15.0282 16.189 15.1268C16.2299 15.2255 
                    16.2509 15.3312 16.2509 15.438C16.2509 15.5447 16.2299 15.6504 16.189 15.7491C16.1482 
                    15.8477 16.0883 15.9373 16.0128 16.0128C15.9373 16.0883 15.8477 16.1482 15.7491 
                    16.189C15.6504 16.2299 15.5447 16.2509 15.438 16.2509C15.3312 16.2509 15.2255 16.2299 
                    15.1268 16.189C15.0282 16.1482 14.9386 16.0883 14.8631 16.0128L8.12545 9.27412L1.3878 
                    16.0128C1.23534 16.1653 1.02856 16.2509 0.812952 16.2509C0.597344 16.2509 0.390566 
                    16.1653 0.238108 16.0128C0.08565 15.8603 4.25015e-09 15.6536 0 15.438C-4.25015e-09 
                    15.2223 0.08565 15.0156 0.238108 14.8631L6.97678 8.12545L0.238108 1.3878C0.08565 
                    1.23534 0 1.02856 0 0.812952C0 0.597344 0.08565 0.390566 0.238108 0.238108C0.390566 
                    0.08565 0.597344 0 0.812952 0C1.02856 0 1.23534 0.08565 1.3878 0.238108L8.12545 
                    6.97678L14.8631 0.238108C15.0156 0.08565 15.2223 -4.25015e-09 15.438 0C15.6536 
                    4.25015e-09 15.8603 0.08565 16.0128 0.238108C16.1653 0.390566 16.2509 0.597344 
                    16.2509 0.812952C16.2509 1.02856 16.1653 1.23534 16.0128 1.3878L9.27412 8.12545L16.0128 
                    14.8631Z"
                        fill="#070216"
                    />
                </svg>
            </button>

            <div class="c-success-kosik__icon ${isWarning ? "c-success-kosik__icon--warning" : ""}">
                ${isWarning
                    ? html`
                          <svg
                              width="26"
                              height="26"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                          >
                              <path
                                  d="M12 9V13"
                                  stroke="currentColor"
                                  stroke-width="2.5"
                                  stroke-linecap="round"
                              />
                              <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
                              <path
                                  d="M10.2832 3.39011C11.049 2.0633 12.951 2.0633 13.7168 3.39011L21.2452 16.4344C22.0111 17.7612 21.0601 19.42 19.5284 19.42H4.4716C2.93992 19.42 1.98895 17.7612 2.75479 16.4344L10.2832 3.39011Z"
                                  stroke="currentColor"
                                  stroke-width="2"
                              />
                          </svg>
                      `
                    : html`
                          <svg
                              width="32"
                              height="32"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                          >
                              <path
                                  d="M20 6L9 17L4 12"
                                  stroke="white"
                                  stroke-width="2.5"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                              />
                          </svg>
                      `}
            </div>

            <h2 class="c-success-kosik__title">${title}</h2>
            <p class="c-success-kosik__message">${message}</p>
        </div>
    `;
};
