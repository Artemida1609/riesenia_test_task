import { html } from "lit-html";

export const renderFormModal = ({
    onClose,
    onSubmit,
    onInput,
    onToggleSource,
    onSelectSource,
    values,
    errors,
    isSubmitting,
    isSuccess,
    isSourceOpen,
}) => html`
    <div class="c-form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div class="c-form-modal__backdrop" @click=${onClose}></div>

        <div class="c-form-modal__panel">
            <button class="c-form-modal__close" @click=${onClose} aria-label="Zavrieť formulár">
                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        d="M18 6L6 18M6 6L18 18"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                    />
                </svg>
            </button>

            ${isSuccess
                ? html`
                      <div class="c-form-modal__success">
                          <div class="c-form-modal__success-icon" aria-hidden="true">✓</div>
                          <h3 class="c-form-modal__success-title">Ďakujeme!</h3>
                          <p class="c-form-modal__success-message">
                              Formulár bol úspešne odoslaný. Čoskoro sa vám ozveme.
                          </p>
                      </div>
                  `
                : html`
                      <form class="c-form-modal__form" @submit=${onSubmit} novalidate>
                          <div class="c-form-modal__header">
                              <h2 id="form-title" class="c-form-modal__title">
                                  Tajná ponuka produktov Dewalt len pre vás
                              </h2>
                              <p class="c-form-modal__required"><span>*</span> povinné polia</p>
                          </div>

                          <div class="c-form-modal__field">
                              <label for="email">E-mail <span>*</span></label>
                              <input
                                  id="email"
                                  name="email"
                                  type="email"
                                  autocomplete="email"
                                  .value=${values.email}
                                  @input=${(e) => onInput("email", e.target.value)}
                                  required
                              />
                              ${
                                  errors.email
                                      ? html`<p class="c-form-modal__error">${errors.email}</p>`
                                      : html``
                              }
                          </div>

                          <div class="c-form-modal__row">
                              <div class="c-form-modal__field">
                                  <label for="full-name">Meno a priezvisko <span>*</span></label>
                                  <input
                                      id="full-name"
                                      name="full-name"
                                      type="text"
                                      autocomplete="name"
                                      .value=${values.fullName}
                                      @input=${(e) => onInput("fullName", e.target.value)}
                                      required
                                  />
                                  ${
                                      errors.fullName
                                          ? html`<p class="c-form-modal__error">
                                                ${errors.fullName}
                                            </p>`
                                          : html``
                                  }
                              </div>

                              <div class="c-form-modal__field">
                                  <label for="phone">Telefónne číslo (mobil) <span>*</span></label>
                                  <input
                                      id="phone"
                                      name="phone"
                                      type="tel"
                                      inputmode="tel"
                                      placeholder="+421 _ _ _  _ _ _  _ _ _"
                                      .value=${values.phone}
                                      @input=${(e) => onInput("phone", e.target.value)}
                                      required
                                  />
                                  ${
                                      errors.phone
                                          ? html`<p class="c-form-modal__error">${errors.phone}</p>`
                                          : html``
                                  }
                              </div>
                          </div>

                          <div class="c-form-modal__field">
                              <label for="source">Odkiaľ ste sa o tejto ponuke dozvedeli? <span>*</span></label>
                              <div class="c-form-modal__select-wrap">
                                  <button
                                      type="button"
                                      id="source"
                                      class="c-form-modal__select-trigger"
                                      @click=${onToggleSource}
                                      aria-haspopup="listbox"
                                      aria-expanded=${String(isSourceOpen)}
                                  >
                                      ${
                                          values.source === "social"
                                              ? "Zo sociálnych sietí"
                                              : values.source === "friend"
                                                ? "Od známeho"
                                                : "Priamo z vášho webu"
                                      }
                                  </button>
                                  <span class="c-form-modal__chevron" aria-hidden="true">
                                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                          <path d="M5 8L10 13L15 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                                      </svg>
                                  </span>

                                  ${
                                      isSourceOpen
                                          ? html`
                                                <ul
                                                    class="c-form-modal__options"
                                                    role="listbox"
                                                    aria-label="Zdroj ponuky"
                                                >
                                                    <li>
                                                        <button
                                                            type="button"
                                                            @click=${() => onSelectSource("web")}
                                                        >
                                                            Priamo z vášho webu
                                                        </button>
                                                    </li>
                                                    <li>
                                                        <button
                                                            type="button"
                                                            @click=${() => onSelectSource("social")}
                                                        >
                                                            Zo sociálnych sietí
                                                        </button>
                                                    </li>
                                                    <li>
                                                        <button
                                                            type="button"
                                                            @click=${() => onSelectSource("friend")}
                                                        >
                                                            Od známeho
                                                        </button>
                                                    </li>
                                                </ul>
                                            `
                                          : html``
                                  }
                              </div>
                              ${
                                  errors.source
                                      ? html`<p class="c-form-modal__error">${errors.source}</p>`
                                      : html``
                              }
                          </div>

                          <div class="c-form-modal__footer">
                              <button type="submit" class="c-form-modal__submit" ?disabled=${isSubmitting}>
                                  ${isSubmitting ? "Odosielam..." : "Získať tajnú ponuku"}
                              </button>
                              <p class="c-form-modal__consent">
                                  Odoslaním formuláru súhlasíte </br> so
                                  <a href="#">spracovaním osobných údajov</a>
                              </p>
                          </div>
                      </form>
                  `}
        </div>
    </div>
`;
