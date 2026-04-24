import { html } from "lit-html";
import { loadData } from "../dataLoader.js";
import { renderSuccessKosik } from "../components/successKosik.js";
import { renderFormModal } from "../components/formModal.js";
import { validateEmail } from "../api/emailApi.js";

/**
 * Solution Page
 */
let showModalForm = false;
let lastFocusedElement = null;
let globalKeydownListener = null;

const setPageScrollLocked = (locked) => {
    if (locked) {
        const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.body.style.overflow = "hidden";
        document.body.style.paddingRight = scrollBarWidth > 0 ? `${scrollBarWidth}px` : "";
        return;
    }

    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
};

const getFocusableElements = (container) => {
    if (!container) {
        return [];
    }

    const candidates = container.querySelectorAll(
        [
            'a[href]:not([tabindex="-1"])',
            'button:not([disabled]):not([tabindex="-1"])',
            'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
            'select:not([disabled]):not([tabindex="-1"])',
            'textarea:not([disabled]):not([tabindex="-1"])',
            '[tabindex]:not([tabindex="-1"])',
        ].join(",")
    );

    return Array.from(candidates).filter((el) => {
        const style = window.getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden";
    });
};

const focusFirstInModal = () => {
    const modal = document.querySelector(".c-form-modal");
    const panel = modal?.querySelector(".c-form-modal__panel");
    const focusables = getFocusableElements(panel);
    (focusables[0] ?? panel)?.focus?.();
};

const ensureGlobalKeydownListener = (rerender) => {
    if (globalKeydownListener) {
        return;
    }

    globalKeydownListener = (event) => {
        if (event.key !== "Escape" && event.key !== "Tab") {
            return;
        }

        if (event.key === "Escape") {
            if (showModalForm) {
                closeModalForm(rerender);
                return;
            }

            if (cartNotice.isVisible) {
                closeCartNotice(rerender);
            }
            return;
        }

        if (!showModalForm) {
            return;
        }

        const modal = document.querySelector(".c-form-modal");
        const panel = modal?.querySelector(".c-form-modal__panel");
        const focusables = getFocusableElements(panel);
        if (focusables.length === 0) {
            event.preventDefault();
            return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
            if (active === first || active === panel || !panel.contains(active)) {
                event.preventDefault();
                last.focus();
            }
            return;
        }

        if (active === last) {
            event.preventDefault();
            first.focus();
        }
    };

    document.addEventListener("keydown", globalKeydownListener);
};

const removeGlobalKeydownListener = () => {
    if (!globalKeydownListener) {
        return;
    }

    document.removeEventListener("keydown", globalKeydownListener);
    globalKeydownListener = null;
};
const initialFormState = {
    values: {
        email: "",
        fullName: "",
        phone: "",
        source: "web",
    },
    errors: {},
    isSubmitting: false,
    isSuccess: false,
    isSourceOpen: false,
};
let formState = structuredClone(initialFormState);

const resetFormState = () => {
    formState = structuredClone(initialFormState);
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9\s-]{9,20}$/;

const validateFormValues = (values) => {
    const errors = {};

    if (!values.email.trim()) {
        errors.email = "E-mail je povinný.";
    } else if (!emailRegex.test(values.email.trim())) {
        errors.email = "Zadajte e-mail v správnom formáte.";
    }

    if (!values.fullName.trim()) {
        errors.fullName = "Meno a priezvisko je povinné.";
    }

    if (!values.phone.trim()) {
        errors.phone = "Telefónne číslo je povinné.";
    } else if (!phoneRegex.test(values.phone.trim())) {
        errors.phone = "Zadajte telefón v správnom formáte.";
    }

    if (!values.source.trim()) {
        errors.source = "Toto pole je povinné.";
    }

    return errors;
};

const closeModalForm = (rerender) => {
    showModalForm = false;
    resetFormState();
    setPageScrollLocked(cartNotice.isVisible);
    if (!cartNotice.isVisible) {
        removeGlobalKeydownListener();
    }
    rerender();

    requestAnimationFrame(() => {
        lastFocusedElement?.focus?.();
        lastFocusedElement = null;
    });
};

const handleCtaClick = (rerender) => {
    resetFormState();
    lastFocusedElement = document.activeElement;
    showModalForm = true;
    setPageScrollLocked(true);
    ensureGlobalKeydownListener(rerender);
    rerender();

    requestAnimationFrame(() => {
        focusFirstInModal();
    });
};

const handleFormInput = (field, value, rerender) => {
    formState = {
        ...formState,
        values: {
            ...formState.values,
            [field]: value,
        },
        isSourceOpen: false,
        errors: {
            ...formState.errors,
            [field]: "",
        },
    };

    rerender();
};

const toggleSourceDropdown = (rerender) => {
    formState = {
        ...formState,
        isSourceOpen: !formState.isSourceOpen,
    };

    rerender();
};

const selectSourceOption = (value, rerender) => {
    formState = {
        ...formState,
        values: {
            ...formState.values,
            source: value,
        },
        isSourceOpen: false,
        errors: {
            ...formState.errors,
            source: "",
        },
    };

    rerender();
};

const handleFormSubmit = async (event, rerender) => {
    event.preventDefault();

    const values = {
        email: formState.values.email.trim(),
        fullName: formState.values.fullName.trim(),
        phone: formState.values.phone.trim(),
        source: formState.values.source.trim(),
    };

    const errors = validateFormValues(values);
    if (Object.keys(errors).length > 0) {
        formState = { ...formState, errors };
        rerender();
        return;
    }

    formState = {
        ...formState,
        values,
        errors: {},
        isSubmitting: true,
        isSourceOpen: false,
    };
    rerender();

    const apiResult = await validateEmail(values.email);

    if (!apiResult.success) {
        formState = {
            ...formState,
            isSubmitting: false,
            errors: {
                ...formState.errors,
                email: apiResult.message || "E-mail sa nepodarilo overiť.",
            },
        };
        rerender();
        return;
    }

    formState = {
        ...formState,
        isSubmitting: false,
        isSuccess: true,
    };
    rerender();
};

const handleBannerClick = () => {};

// Solution main banner
const solutionBanner = (banner) => html`
    <div class="c-solution-banner">
        <div class="c-solution-banner__image"></div>
        <div class="c-solution-banner__overlay"></div>
        <div class="c-solution-banner__content">
            <h1 class="c-solution-banner__content__title">${banner.title}</h1>
            <div class="c-solution-banner__content__description">${banner.description}</div>
            <button class="c-solution-banner__content__button" @click=${() => handleBannerClick()}>
                <span class="sb-text">${banner.ctaText}</span>
                <svg
                    class="sb-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M15.7845 9.59695L10.722 14.6595C10.5634 14.818 10.3485 14.907 
                        10.1243 14.907C9.90013 14.907 9.68515 14.818 9.52664 14.6595C9.36813 
                        14.5009 9.27908 14.286 9.27908 14.0618C9.27908 13.8376 9.36813 13.6227 
                        9.52664 13.4641L13.1484 9.84375H2.8125C2.58872 9.84375 2.37411 9.75486 
                        2.21588 9.59662C2.05764 9.43839 1.96875 9.22378 1.96875 9C1.96875 8.77623 
                        2.05764 8.56161 2.21588 8.40338C2.37411 8.24515 2.58872 8.15625 2.8125 
                        8.15625H13.1484L9.52805 4.53375C9.36954 4.37524 9.28049 4.16026 9.28049 
                        3.93609C9.28049 3.71193 9.36954 3.49695 9.52805 3.33844C9.68655 3.17993 
                        9.90154 3.09088 10.1257 3.09088C10.3499 3.09088 10.5649 3.17993 10.7234 
                        3.33844L15.7859 8.40094C15.8645 8.47943 15.9269 8.57269 15.9695 8.67537C16.012 
                        8.77804 16.0338 8.88811 16.0337 8.99924C16.0335 9.11037 16.0115 9.22038 15.9687 
                        9.32296C15.9259 9.42553 15.8633 9.51865 15.7845 9.59695Z"
                        fill="currentColor"
                    />
                </svg>
            </button>
        </div>
    </div>
`;

// Solution CTA section
const solutionCta = (ctaBanner, rerender) => html`
    <div class="c-solution-cta">
        <div class="c-solution-cta__image"></div>

        <div class="c-solution-cta__overlay"></div>

        <div class="c-solution-cta__content">
            <h2 class="c-solution-cta__content__title">${ctaBanner.title}</h2>

            <div class="c-solution-cta__content__description">${ctaBanner.description}</div>

            <button
                class="c-solution-cta__content__button"
                @click=${() => handleCtaClick(rerender)}
            >
                <span class="sc-text">${ctaBanner.ctaText}</span>

                <svg
                    class="sc-icon"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M4.16663 10H15.8333M15.8333 10L9.99996 4.16669M15.8333 10L9.99996 15.8334"
                        stroke="currentColor"
                        stroke-width="1.67"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
            </button>
        </div>
    </div>
`;

const productImages = {
    1: new URL("../assets/images/drill-1.jpg", import.meta.url).href,
    2: new URL("../assets/images/drill-2.jpg", import.meta.url).href,
};

const loadQuantities = () => {
    try {
        return JSON.parse(localStorage.getItem("productQuantities")) || {};
    } catch {
        return {};
    }
};
const saveQuantities = (quantities) => {
    localStorage.setItem("productQuantities", JSON.stringify(quantities));
};

const quantities = loadQuantities();
const initialCartNotice = {
    isVisible: false,
    type: "success",
    count: 1,
    maxCount: 10,
};
let cartNotice = { ...initialCartNotice };

const closeCartNotice = (rerender) => {
    cartNotice = { ...initialCartNotice };
    setPageScrollLocked(showModalForm);
    if (!showModalForm) {
        removeGlobalKeydownListener();
    }
    rerender();
};

const solutionProducts = (products, rerender) => html`
    <div class="c-solution-products">
        ${products.map((product) => {
            const count = quantities[product.id] ?? 1;

            const updateCount = (newCount) => {
                if (newCount > 10) {
                    cartNotice = {
                        isVisible: true,
                        type: "warning",
                        count,
                        maxCount: 10,
                    };
                    setPageScrollLocked(true);
                    ensureGlobalKeydownListener(rerender);
                    rerender();
                    return;
                }

                quantities[product.id] = Math.max(1, Math.min(10, newCount));
                saveQuantities(quantities);
                rerender();
            };
            const hasNewBadge = product.badges?.find((b) => b.type === "new");
            const hasDiscountBadge = product.badges?.find((b) => b.type === "discount");
            return html`
                <div class="c-solution-products__item">
                    <div class="c-solution-products__item__decorative-spans">
                        ${
                            hasDiscountBadge
                                ? html`
                                      <span
                                          class="c-solution-products__item__decorative-spans__sale"
                                      >
                                          ${hasDiscountBadge.label}
                                      </span>
                                  `
                                : ""
                        }
                        ${
                            hasNewBadge
                                ? html`
                                      <span
                                          class="c-solution-products__item__decorative-spans__new"
                                      >
                                          ${hasNewBadge.label}
                                      </span>
                                  `
                                : ""
                        }
                    </div>
                    <div
                        class="c-solution-products__item__decorative-spans c-solution-products__item__decorative-spans--right"
                    >
                        <span class="c-solution-products__item__decorative-spans__compare">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <g clip-path="url(#clip0_38_609)">
                                <path
                                    d="M8.51855 0.262695V2.1709C8.80054 2.27875 9.0395 2.47224 
                                    9.20605 2.71875L13.3672 1.85352L13.4062 1.8457L13.4229 1.88184L15.3008 
                                    5.91895H16.0498V6.64062C16.0498 8.26215 14.7309 9.58105 13.1094 
                                    9.58105C11.4879 9.58105 10.1689 8.26215 10.1689 6.64062V5.91895H10.918L12.2021 
                                    3.15527L9.44141 3.72949C9.3684 4.26273 9.00635 4.70283 8.51855 
                                    4.88965V12.7939H9.60547C10.3846 12.7939 11.0186 13.4279 11.0186 
                                    14.207V14.7002H12.0498V15.7373H3.98145V14.7002H5.0127V14.207C5.0127 
                                    13.4279 5.64664 12.7939 6.42578 12.7939H7.48145V4.89062C7.17867 4.77474 6.9248 
                                    4.56121 6.75781 4.28809L3.63672 4.93652L5.08203 8.04395H5.83105V8.76562C5.83105 
                                    10.3871 4.51215 11.7061 2.89062 11.7061C1.2691 11.7061 -0.0498047 10.3871 
                                    -0.0498047 8.76562V8.04395H0.699219L2.51953 4.13086L2.53027 4.10742L2.55469 
                                    4.10254L6.56934 3.2666C6.66225 2.76314 7.01389 2.3508 7.48145 2.17188V0.262695H8.51855ZM6.42578 
                                    13.8311C6.2188 13.8311 6.0498 14.0001 6.0498 14.207V14.7002H9.98145V14.207C9.98145 
                                    14.0001 9.81248 13.8311 9.60547 13.8311H6.42578ZM1.01562 9.08105C1.16642 9.98072 1.94884 
                                    10.6689 2.89062 10.6689C3.83241 10.6689 4.61483 9.98072 4.76562 9.08105H1.01562ZM11.2344 
                                    6.95605C11.3852 7.85572 12.1676 8.54395 13.1094 8.54395C14.0512 8.54395 14.8336 7.85572 14.9844 
                                    6.95605H11.2344ZM1.84473 8.04395H3.93652L2.89062 5.79199L1.84473 8.04395ZM12.0635 
                                    5.91895H14.1553L13.1094 3.66699L12.0635 5.91895ZM8 3.1123C7.76915 3.1123 7.58105 3.3004 
                                    7.58105 3.53125C7.58105 3.7621 7.76915 3.9502 8 3.9502C8.23085 3.9502 8.41895 3.7621 8.41895 
                                    3.53125C8.41895 3.3004 8.23085 3.1123 8 3.1123Z"
                                    fill="#070216"
                                    stroke="#070216"
                                    stroke-width="0.1"
                                />
                                <defs>
                                    <clipPath id="clip0_38_609">
                                        <rect width="16" height="16" fill="white" />
                                    </clipPath>
                                </defs>
                            </svg>
                        </span>
                        <span class="c-solution-products__item__decorative-spans__favorite">
                          <svg width="16" height="14" viewBox="0 0 16 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path 
                            d="M13.6609 1.87454C13.3204 1.53387 12.9161 1.26364 12.4711 1.07926C12.0262 0.894886 11.5492 
                            0.799988 11.0676 0.799988C10.5859 0.799988 10.109 0.894886 9.66401 1.07926C9.21903 1.26364 
                            8.81475 1.53387 8.47424 1.87454L7.76758 2.5812L7.06091 1.87454C6.37311 1.18674 5.44026 0.800344 
                            4.46758 0.800344C3.49489 0.800344 2.56204 1.18674 1.87424 1.87454C1.18645 2.56233 0.800049 3.49518 
                            0.800049 4.46787C0.800049 5.44056 1.18645 6.37341 1.87424 7.0612L2.58091 7.76787L7.76758 
                            12.9545L12.9542 7.76787L13.6609 7.0612C14.0016 6.7207 14.2718 6.31641 14.4562 5.87144C14.6406 
                            5.42647 14.7355 4.94953 14.7355 4.46787C14.7355 3.98621 14.6406 3.50927 14.4562 3.0643C14.2718 
                            2.61933 14.0016 2.21504 13.6609 1.87454V1.87454Z" 
                            stroke="#070216" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
                            />
                          </svg>
                        </span>
                    </div>
                    <img
                        class="c-solution-products__item__image"
                        src="${productImages[product.id] ?? product.imageUrl}"
                        alt="${product.name}"
                    />
                    <div class="c-solution-products__item__rating-container">
                        <div>
                            ${[0, 1, 2, 3, 4].map((index) => {
                                const fillColor =
                                    product.rating > index ? "var(--yellow)" : "var(--light-gray)";
                                return html`<span class="star">
                                    <svg
                                        width="13"
                                        height="13"
                                        viewBox="0 0 13 13"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M6.50052 10.4607L2.47747 13L3.54012 8.19325L0 4.94325L4.66558 
                                              4.537L6.50052 0L8.33442 4.537L13 4.94325L9.45988 8.19325L10.5225 
                                              13L6.50052 10.4607Z"
                                            fill="${fillColor}"
                                        />
                                    </svg>
                                </span>`;
                            })}
                            <span>(${product.reviewCount})</span>
                        </div>
                        <h3 class="c-solution-products__item__name">${product.name}</h3>
                        <p class="c-solution-products__item__sku">${product.sku}</p>
                    </div>
                    <div class="c-solution-products__item__price-container">
                        <div class="c-solution-products__item__price-container__prices">
                            <span
                                class="c-solution-products__item__price-container__prices__original"
                                >${product.originalPrice}€</span
                            >
                            <span class="c-solution-products__item__price-container__prices__sale"
                                >${product.salePrice}€</span
                            >
                            <span
                                class="c-solution-products__item__price-container__prices__without-vat"
                                >${product.priceWithoutVAT}€
                                <span
                                    class="c-solution-products__item__price-container__prices__vat"
                                    >bez DPH</span
                                ></span
                            >
                        </div>
                        <p class="c-solution-products__item__stock">${product.stock}</p>
                    </div>
                    <div class="c-solution-products__item__actions">
                        <div class="c-solution-products__item__quantity-container">
                            <button class="c-solution-products__item__quantity-button" 
                            ?disabled="${count <= 1}"
                            @click=${() => updateCount(count - 1)}>
                                <svg
                                    width="12"
                                    height="2"
                                    viewBox="0 0 12 2"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path d="M0 0H12V2H0V0Z" fill="currentColor" />
                                </svg>
                            </button>
                            <span class="c-solution-products__item__quantity">${count}</span>
                            <button class="c-solution-products__item__quantity-button" 
                            @click=${() => updateCount(count + 1)}>
                                <svg
                                    width="12"
                                    height="12"
                                    viewBox="0 0 12 12"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        fill-rule="evenodd"
                                        clip-rule="evenodd"
                                        d="M7 5V0H5V5H0V7H5V12H7V7H12V5H7Z"
                                        fill="currentColor"
                                    />
                                </svg>
                            </button>
                        </div>
                        <button
                            class="c-solution-products__item__add-to-cart"
                            @click=${() => {
                                cartNotice = {
                                    isVisible: true,
                                    type: "success",
                                    count,
                                    maxCount: 10,
                                };
                                setPageScrollLocked(true);
                                ensureGlobalKeydownListener(rerender);
                                rerender();
                            }}
                        >
                            <svg
                                width="24"
                                height="23"
                                viewBox="0 0 24 23"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6M10 21C10 21.5523 9.55228 22 9 22C8.44772 22 8 21.5523 8 21C8 20.4477 8.44772 20 9 20C9.55228 20 10 20.4477 10 21ZM21 21C21 21.5523 20.5523 22 20 22C19.4477 22 19 21.5523 19 21C19 20.4477 19.4477 20 20 20C20.5523 20 21 20.4477 21 21Z"
                                    stroke="white"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                            </svg>
                            <p class="c-solution-products__item__add-to-cart__text">Do košíka</p>
                        </button>
                    </div>
                </div>
            `;
        })}
    </div>
`;

const categoriesImages = {
    "elektricke-naradie": new URL("../assets/images/category-1.jpg", import.meta.url).href,
    "zahrada-a-les": new URL("../assets/images/category-2.jpg", import.meta.url).href,
    "cistenie-a-upratovanie": new URL("../assets/images/category-3.jpg", import.meta.url).href,
    "rucne-naradie": new URL("../assets/images/category-4.jpg", import.meta.url).href,
    prislusenstvo: new URL("../assets/images/category-5.jpg", import.meta.url).href,
};

const topCategories = (categories) => {
    return html`
        <div class="c-solution-categories__list">
            <h1 class="c-solution-categories__list__title">Top kategórie produktov</h1>
            ${categories.map(
                (category) => html`
                    <div
                        class="c-solution-categories__list__item ${category.id === "prislusenstvo"
                            ? "c-solution-categories__list__item--prislusenstvo"
                            : ""}"
                    >
                        <div class="c-solution-categories__list__item__overlay"></div>
                        <img
                            src="${categoriesImages[category.id] ?? category.imageUrl}"
                            alt="${category.name}"
                            class="c-solution-categories__list__item__image"
                        />
                        <div class="c-solution-categories__list__item__info">
                            <p class="c-solution-categories__list__item__name">${category.name}</p>
                            <span class="c-solution-categories__list__item__count"
                                >${category.productCount}</span
                            >
                        </div>

                        <div
                            class="c-solution-categories__list__item__subcategories ${category.id ===
                            "prislusenstvo"
                                ? "c-solution-categories__list__item__subcategories--prislusenstvo"
                                : ""}"
                        >
                            ${(category.subcategories ?? []).map(
                                (sub) =>
                                    html` <div class="c-solution-categories__list__item__sub">
                                        <p class="c-solution-categories__list__item__sub__name">
                                            ${sub.name}
                                        </p>
                                    </div>`
                            )}
                        </div>
                        <a href="#" class="c-solution-categories__list__item__view-all">
                            Všetky kategórie
                            <span
                                ><svg
                                    class="sb-icon"
                                    width="20"
                                    height="20"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        d="M15.7845 9.59695L10.722 14.6595C10.5634 14.818 10.3485 14.907 
                        10.1243 14.907C9.90013 14.907 9.68515 14.818 9.52664 14.6595C9.36813 
                        14.5009 9.27908 14.286 9.27908 14.0618C9.27908 13.8376 9.36813 13.6227 
                        9.52664 13.4641L13.1484 9.84375H2.8125C2.58872 9.84375 2.37411 9.75486 
                        2.21588 9.59662C2.05764 9.43839 1.96875 9.22378 1.96875 9C1.96875 8.77623 
                        2.05764 8.56161 2.21588 8.40338C2.37411 8.24515 2.58872 8.15625 2.8125 
                        8.15625H13.1484L9.52805 4.53375C9.36954 4.37524 9.28049 4.16026 9.28049 
                        3.93609C9.28049 3.71193 9.36954 3.49695 9.52805 3.33844C9.68655 3.17993 
                        9.90154 3.09088 10.1257 3.09088C10.3499 3.09088 10.5649 3.17993 10.7234 
                        3.33844L15.7859 8.40094C15.8645 8.47943 15.9269 8.57269 15.9695 8.67537C16.012 
                        8.77804 16.0338 8.88811 16.0337 8.99924C16.0335 9.11037 16.0115 9.22038 15.9687 
                        9.32296C15.9259 9.42553 15.8633 9.51865 15.7845 9.59695Z"
                                        fill="currentColor"
                                    /></svg
                            ></span>
                        </a>
                    </div>
                `
            )}
        </div>
    `;
};

// Main page template
export const renderSolutionPage = (data, rerender) => {
    if (!data) {
        return html`<div class="l-solution">Loading...</div>`;
    }

    const isOverlayOpen = showModalForm || cartNotice.isVisible;
    setPageScrollLocked(isOverlayOpen);
    if (isOverlayOpen) {
        ensureGlobalKeydownListener(rerender);
    } else {
        removeGlobalKeydownListener();
    }

    console.log("data.banner:\n", data.banner);
    console.log("data.ctaBanner:\n", data.ctaBanner);
    console.log("data.products:\n", data.products);
    console.log("data.categories:\n", data.categories);
    return html`
        <div class="l-solution">
            <div class="l-solution__banner">
                <div class="l-container">${data.banner ? solutionBanner(data.banner) : html``}</div>
            </div>

            <div class="l-solution__content">
                <div class="l-container is-shorter">
                    ${cartNotice.isVisible
                        ? renderSuccessKosik({
                              onClose: () => closeCartNotice(rerender),
                              type: cartNotice.type,
                              count: cartNotice.count,
                              maxCount: cartNotice.maxCount,
                          })
                        : html``}
                    ${showModalForm
                        ? renderFormModal({
                              onClose: () => closeModalForm(rerender),
                              onSubmit: (e) => handleFormSubmit(e, rerender),
                              onInput: (field, value) => handleFormInput(field, value, rerender),
                              onToggleSource: () => toggleSourceDropdown(rerender),
                              onSelectSource: (value) => selectSourceOption(value, rerender),
                              values: formState.values,
                              errors: formState.errors,
                              isSubmitting: formState.isSubmitting,
                              isSuccess: formState.isSuccess,
                              isSourceOpen: formState.isSourceOpen,
                          })
                        : html``}
                    <div class="c-solution-content">
                        <div class="c-solution-content__cta">
                            ${data.ctaBanner ? solutionCta(data.ctaBanner, rerender) : html``}
                        </div>

                        <div class="c-solution-content__products">
                            ${data.products ? solutionProducts(data.products, rerender) : html``}
                        </div>
                    </div>
                    <div class="c-solution-content__categories">
                        ${data.categories ? topCategories(data.categories) : html``}
                    </div>
                </div>
            </div>

            <div class="l-solution__categories">
                <div class="l-container">
                    <div class="c-solution-categories"></div>
                </div>
            </div>
        </div>
    `;
};

/**
 * Load data and render the solution page
 */
export const loadAndRenderSolutionPage = async () => {
    try {
        cartNotice = { ...initialCartNotice };
        showModalForm = false;
        resetFormState();
        const data = await loadData();
        return renderSolutionPage(data);
    } catch (error) {
        return html`<div class="l-solution">Error loading data: ${error.message}</div>`;
    }
};
