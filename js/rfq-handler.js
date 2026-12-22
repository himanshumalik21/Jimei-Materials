/**
 * Jimei Materials — Web3Forms Lead Generation & RFQ Handler
 * Official Web3Forms asynchronous submission with client validation,
 * structured email formatting, source/UTM tracking, honeypot spam protection,
 * and Google Analytics 4 conversion event logging.
 */

window.JIMEI_CONFIG = window.JIMEI_CONFIG || {
  web3forms_access_key: "37a186c8-4229-4101-ae8e-a480e50b9942",
  recipient_email: "sales@jimei-materials.com"
};

document.addEventListener("DOMContentLoaded", function () {
  var RFQ_I18N = {
    en: {
      required: "Please complete all required fields marked with an asterisk (*).",
      sending: "Transmitting RFQ to Engineering...",
      success: "<strong>Inquiry Received Successfully!</strong> Thank you for your inquiry. Our Shenzhen engineering team reviews submitted specifications and drawings and responds promptly. Please email Gerber, DXF, STEP, or PDF drawings (or request a mutual NDA) directly to <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Notice:</strong> Submission service is currently processing in standby mode. Your entered specifications have been preserved. Please email your details directly to <strong>sales@jimei-materials.com</strong> for immediate review.",
      errorPrefix: "Submission Error:",
      errorSuffix: "Your entered parameters have been preserved.",
      network: "<strong>Network Communication Notice:</strong> Unable to connect to the form processor. Your specifications have been preserved. Please copy and email your request directly to <strong>sales@jimei-materials.com</strong> or call <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Product / Drawing Interest: "
    },
    de: {
      required: "Bitte füllen Sie alle mit einem Sternchen (*) markierten Pflichtfelder aus.",
      sending: "Anfrage wird an das Engineering-Team übermittelt...",
      success: "<strong>Anfrage erfolgreich übermittelt!</strong> Vielen Dank für Ihre technische Anfrage. Unser Ingenieurteam in Shenzhen prüft Ihre Spezifikationen umgehend. Bitte senden Sie Gerber-, DXF-, STEP- oder PDF-Zeichnungen (oder eine NDA-Anforderung) direkt an <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Hinweis:</strong> Der Formularservice befindet sich vorübergehend im Standby-Modus. Ihre Angaben bleiben erhalten – bitte senden Sie Ihre Anfrage direkt an <strong>sales@jimei-materials.com</strong>.",
      errorPrefix: "Übermittlungsfehler:",
      errorSuffix: "Ihre eingegebenen Parameter wurden beibehalten.",
      network: "<strong>Verbindungshinweis:</strong> Keine Verbindung zum Formularserver. Ihre Eingaben bleiben erhalten. Bitte senden Sie Ihre Anfrage direkt an <strong>sales@jimei-materials.com</strong> oder telefonisch an <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Produkt- / Zeichnungsinteresse: "
    },
    fr: {
      required: "Veuillez remplir tous les champs obligatoires marqués d'un astérisque (*).",
      sending: "Transmission de la demande d'ingénierie en cours...",
      success: "<strong>Demande envoyée avec succès !</strong> Merci pour votre demande technique. Notre équipe d'ingénierie à Shenzhen étudie vos spécifications. Veuillez envoyer vos plans Gerber, DXF, STEP ou PDF (ou une demande de NDA) à <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Avis :</strong> Le service de formulaire est momentanément en veille. Vos données sont conservées : veuillez envoyer votre demande à <strong>sales@jimei-materials.com</strong>.",
      errorPrefix: "Erreur d'envoi :",
      errorSuffix: "Vos paramètres saisis ont été conservés.",
      network: "<strong>Avis réseau :</strong> Impossible de joindre le serveur de formulaire. Vos données sont conservées. Veuillez écrire directement à <strong>sales@jimei-materials.com</strong> ou appeler le <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Produit / Plan souhaité : "
    },
    es: {
      required: "Por favor complete todos los campos obligatorios marcados con un asterisco (*).",
      sending: "Enviando solicitud técnica al equipo de ingeniería...",
      success: "<strong>¡Solicitud recibida correctamente!</strong> Gracias por su consulta. Nuestro equipo de ingeniería en Shenzhen revisará sus especificaciones. Envíe planos Gerber, DXF, STEP o PDF (o solicitud de NDA) directamente a <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Aviso:</strong> El servicio de envío está en modo de espera. Sus datos se han conservado; envíe su solicitud directamente a <strong>sales@jimei-materials.com</strong>.",
      errorPrefix: "Error de envío:",
      errorSuffix: "Sus parámetros introducidos se han conservado.",
      network: "<strong>Aviso de conexión:</strong> No se pudo conectar con el procesador del formulario. Sus datos se conservan. Envíe su solicitud a <strong>sales@jimei-materials.com</strong> o llame al <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Producto / Plano de interés: "
    },
    it: {
      required: "Si prega di compilare tutti i campi obbligatori contrassegnati con asterisco (*).",
      sending: "Invio della richiesta tecnica al team di ingegneria...",
      success: "<strong>Richiesta inviata con successo!</strong> Grazie per averci contattato. Il nostro team tecnico a Shenzhen esaminerà le vostre specifiche. Inviate disegni Gerber, DXF, STEP o PDF (o richieste NDA) a <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Avviso:</strong> Il servizio di invio è temporaneamente in standby. I dati inseriti sono stati conservati: inviate la richiesta a <strong>sales@jimei-materials.com</strong>.",
      errorPrefix: "Errore di invio:",
      errorSuffix: "I parametri inseriti sono stati conservati.",
      network: "<strong>Avviso di rete:</strong> Impossibile contattare il server del modulo. I vostri dati sono stati conservati. Scrivete a <strong>sales@jimei-materials.com</strong> o chiamate <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Prodotto / Disegno richiesto: "
    },
    nl: {
      required: "Vul alle verplichte velden met een asterisk (*) in.",
      sending: "Offerteaanvraag wordt verzonden naar Engineering...",
      success: "<strong>Aanvraag succesvol ontvangen!</strong> Hartelijk dank voor uw technische aanvraag. Ons engineeringteam in Shenzhen beoordeelt uw specificaties. Stuur Gerber-, DXF-, STEP- of PDF-tekeningen (of een NDA-verzoek) rechtstreeks naar <strong>sales@jimei-materials.com</strong>.",
      standby: "<strong>Let op:</strong> De formulierservice staat tijdelijk in stand-by. Uw gegevens zijn bewaard; stuur uw aanvraag rechtstreeks naar <strong>sales@jimei-materials.com</strong>.",
      errorPrefix: "Verzendfout:",
      errorSuffix: "Uw ingevulde gegevens zijn bewaard gebleven.",
      network: "<strong>Netwerkmelding:</strong> Kan geen verbinding maken met de formulierserver. Uw gegevens zijn bewaard. Stuur uw aanvraag naar <strong>sales@jimei-materials.com</strong> of bel <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong>.",
      productPrefix: "Product / Tekening referentie: "
    },
    ja: {
      required: "必須項目（*印）をすべてご入力ください。",
      sending: "技術見積依頼（RFQ）を送信しています...",
      success: "<strong>お問い合わせを受け付けました。</strong> 深圳の技術チームが仕様を確認のうえ回答いたします。Gerber / DXF / STEP / PDF図面やNDAのご希望は <strong>sales@jimei-materials.com</strong> 宛てに直接ご送付ください。",
      standby: "<strong>お知らせ：</strong> 送信サービスは現在スタンバイ状態です。入力内容は保持されていますので、<strong>sales@jimei-materials.com</strong> まで直接メールでお送りください。",
      errorPrefix: "送信エラー：",
      errorSuffix: "入力された技術仕様は保持されています。",
      network: "<strong>通信エラー：</strong> フォームサーバーに接続できませんでした。入力内容は保持されていますので、<strong>sales@jimei-materials.com</strong> または <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong> まで直接ご連絡ください。",
      productPrefix: "対象製品・図面参照："
    },
    ko: {
      required: "필수 입력 항목(*)을 모두 작성해 주세요.",
      sending: "엔지니어링 견적 요청(RFQ)을 전송 중입니다...",
      success: "<strong>문의가 정상적으로 접수되었습니다.</strong> 선전 엔지니어링 팀이 사양을 검토 후 신속히 회신드립니다. Gerber, DXF, STEP, PDF 도면 및 NDA 요청은 <strong>sales@jimei-materials.com</strong> 으로 직접 발송해 주세요.",
      standby: "<strong>안내:</strong> 폼 전송 서비스가 일시 대기 상태입니다. 입력하신 사양은 유지되었으며 <strong>sales@jimei-materials.com</strong> 으로 직접 전달하실 수 있습니다.",
      errorPrefix: "전송 오류:",
      errorSuffix: "입력하신 사양 정보는 유지되었습니다.",
      network: "<strong>네트워크 안내:</strong> 폼 서버에 연결할 수 없습니다. 입력 내용은 유지되었으니 <strong>sales@jimei-materials.com</strong> 또는 <strong>+86 188 1887 1070</strong> / <strong>+86 190 9830 9814</strong> 로 직접 연락해 주세요.",
      productPrefix: "문의 제품 / 도면 항목: "
    }
  };
  var htmlLangRaw = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
  var langBase = htmlLangRaw.split("-")[0];
  var L = RFQ_I18N[langBase] || RFQ_I18N.en;

  // 1. Automatic UTM & Source Tracking on All Links and Forms
  const urlParams = new URLSearchParams(window.location.search);
  const utmSource = urlParams.get("utm_source") || "";
  const utmMedium = urlParams.get("utm_medium") || "";
  const utmCampaign = urlParams.get("utm_campaign") || "";
  const referrer = document.referrer || "direct";
  const pagePath = window.location.pathname || "/";

  // Form Setup & Handling
  const rfqForm = document.getElementById("rfqForm") || document.getElementById("form");
  if (!rfqForm) return;

  // Pre-fill technology & product from query parameters (e.g., ?technology=PrecisionCeramics&product=...)
  const techParam = urlParams.get("technology");
  const productParam = urlParams.get("product");
  if (techParam) {
    const techSelect = rfqForm.querySelector('select[name="technology"]');
    if (techSelect) {
      const normalized = techParam.toLowerCase();
      for (const opt of techSelect.options) {
        if (opt.value && (opt.value.toLowerCase() === normalized ||
            (normalized === "precisionceramics" && (opt.value.startsWith("Fine Ceramics") || opt.value.startsWith("Precision Ceramic"))) ||
            (normalized === "ceramicpowder" && opt.value.startsWith("Ceramic Powder")) ||
            (normalized === "ceramicsubstrate" && opt.value.startsWith("Ceramic Substrate")))) {
          techSelect.value = opt.value;
          break;
        }
      }
    }
  }
  if (productParam) {
    const specsBox = rfqForm.querySelector('textarea[name="technical_specs"]');
    if (specsBox && !specsBox.value) {
      specsBox.value = L.productPrefix + productParam.replace(/-/g, " ") + "\n";
    }
  }

  const submitBtn = rfqForm.querySelector('button[type="submit"]');
  const alertContainer = document.getElementById("rfqAlertContainer") || createAlertContainer(rfqForm);
  const pageLoadTime = Date.now();

  function trackRfq(eventName, parameters = {}) {
    const payload = Object.assign({ lead_method: "rfq_form", source_page: pagePath }, parameters);
    if (window.JimeiAnalytics && typeof window.JimeiAnalytics.emitEvent === "function") {
      window.JimeiAnalytics.emitEvent(eventName, payload);
    } else if (typeof gtag === "function" && !window["ga-disable-G-MF30RCX51H"]) {
      gtag("event", eventName, payload);
    }
  }

  rfqForm.addEventListener("input", function () {
    trackRfq("rfq_start");
  }, { once: true });

  rfqForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    hideAlert(alertContainer);

    // Validate required fields
    if (!rfqForm.checkValidity()) {
      e.stopPropagation();
      rfqForm.classList.add("was-validated");
      showAlert(alertContainer, "danger", L.required);
      return;
    }

    // Bot defense 1: Honeypot check
    const botcheck = rfqForm.querySelector('input[name="botcheck"]');
    if (botcheck && botcheck.checked) {
      console.warn("Submission blocked by honeypot.");
      return;
    }

    // Bot defense 2: Too rapid submission (<1.5 seconds)
    if (Date.now() - pageLoadTime < 1500) {
      console.warn("Submission blocked: submitted too quickly.");
      return;
    }

    // Set Access Key
    let accessKeyInput = rfqForm.querySelector('input[name="access_key"]');
    if (!accessKeyInput) {
      accessKeyInput = document.createElement("input");
      accessKeyInput.type = "hidden";
      accessKeyInput.name = "access_key";
      rfqForm.appendChild(accessKeyInput);
    }
    if (!accessKeyInput.value || accessKeyInput.value === "YOUR_ACCESS_KEY_HERE") {
      accessKeyInput.value = window.JIMEI_CONFIG.web3forms_access_key;
    }

    // Extract Form Values for Structured Lead Assembly
    const name = (rfqForm.querySelector('[name="name"]') || {}).value || "";
    const email = (rfqForm.querySelector('[name="email"]') || {}).value || "";
    const company = (rfqForm.querySelector('[name="company"]') || {}).value || "";
    const country = (rfqForm.querySelector('[name="country"]') || {}).value || "";
    const phone = (rfqForm.querySelector('[name="phone"]') || {}).value || "";
    const tech = (rfqForm.querySelector('[name="technology"]') || {}).value || "Ceramic Substrate";
    const app = (rfqForm.querySelector('[name="application"]') || {}).value || "Not Specified";
    const material = (rfqForm.querySelector('[name="ceramic_material"]') || {}).value || "Not Specified";
    const cerThickness = (rfqForm.querySelector('[name="ceramic_thickness"]') || {}).value || "Not Specified";
    const cuThickness = (rfqForm.querySelector('[name="copper_thickness"]') || {}).value || "Not Specified";
    const dimensions = (rfqForm.querySelector('[name="dimensions"]') || {}).value || "Not Specified";
    const quantity = (rfqForm.querySelector('[name="quantity"]') || rfqForm.querySelector('[name="quantity_phase"]') || {}).value || "Not Specified";
    const stage = (rfqForm.querySelector('[name="target_stage"]') || {}).value || "Not Specified";
    const delivery = (rfqForm.querySelector('[name="delivery_date"]') || {}).value || "Standard";
    const specs = (rfqForm.querySelector('[name="message"]') || rfqForm.querySelector('[name="technical_specs"]') || {}).value || "";

    // Compute Dynamic Structured Subject Line
    const subjectPrefix = tech.includes("(") ? tech.split("(")[0].trim() : tech;
    const computedSubject = `New ${subjectPrefix} RFQ: ${company || name || "Customer Inquiry"}`;
    
    let subjectInput = rfqForm.querySelector('input[name="subject"]');
    if (!subjectInput) {
      subjectInput = document.createElement("input");
      subjectInput.type = "hidden";
      subjectInput.name = "subject";
      rfqForm.appendChild(subjectInput);
    }
    subjectInput.value = computedSubject;

    // Structured Lead Format for Jimei Sales Inbox
    const structuredSummary = [
      `New ${subjectPrefix} RFQ`,
      `Customer: ${name}`,
      `Company: ${company}`,
      `Country: ${country}`,
      `Email: ${email} | Phone: ${phone || 'N/A'}`,
      `Technology: ${tech}`,
      `Application: ${app}`,
      `Material: ${material}`,
      `Ceramic Thickness: ${cerThickness}`,
      `Copper Thickness: ${cuThickness}`,
      `Dimensions: ${dimensions}`,
      `Quantity: ${quantity}`,
      `Target Stage: ${stage}`,
      `Required Delivery: ${delivery}`,
      `Technical Requirements: ${specs}`,
      `Source Page: ${pagePath}`,
      `UTM: source=${utmSource || 'direct'}, medium=${utmMedium || 'none'}, campaign=${utmCampaign || 'none'}`,
      `Referrer: ${referrer}`
    ].join("\n");

    // Append structured summary field
    let summaryInput = rfqForm.querySelector('input[name="rfq_summary"]');
    if (!summaryInput) {
      summaryInput = document.createElement("input");
      summaryInput.type = "hidden";
      summaryInput.name = "rfq_summary";
      rfqForm.appendChild(summaryInput);
    }
    summaryInput.value = structuredSummary;

    // Append tracking fields
    appendHiddenField(rfqForm, "source_page", pagePath);
    appendHiddenField(rfqForm, "utm_source", utmSource);
    appendHiddenField(rfqForm, "utm_medium", utmMedium);
    appendHiddenField(rfqForm, "utm_campaign", utmCampaign);
    appendHiddenField(rfqForm, "referrer", referrer);

    // Disable button & trigger Loading State
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>' + L.sending;

    try {
      const formData = new FormData(rfqForm);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (response.status === 200 && result.success) {
        // Success State
        showAlert(
          alertContainer,
          "success",
          L.success
        );
        rfqForm.reset();
        rfqForm.classList.remove("was-validated");

        // Record a lead only after Web3Forms accepts the submission.
        const baseCtx = (window.JimeiTaxonomy && typeof window.JimeiTaxonomy.getContext === "function")
          ? window.JimeiTaxonomy.getContext()
          : {
              product_line: "corporate",
              product_id: pagePath.replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "") || "index",
              page_slug: pagePath.replace(/^\/+|\/+$/g, "").replace(/\.html$/i, "") || "index",
              content_type: "product_detail",
              market_region: "OTHER",
              page_locale: document.documentElement.getAttribute("lang") || "en-US",
              traffic_intent: "direct"
            };
        const selectedTechnology = rfqForm.querySelector('select[name="technology"]');
        const leadProductLine = (selectedTechnology && window.JimeiTaxonomy)
          ? window.JimeiTaxonomy.mapSelectToProductLine(tech, baseCtx.product_line)
          : baseCtx.product_line;
        const conversionPayload = {
          product_line: leadProductLine !== "corporate" && leadProductLine !== "multi_product" ? leadProductLine : baseCtx.product_line,
          lead_product_line: leadProductLine,
          product_id: baseCtx.product_id,
          page_slug: baseCtx.page_slug,
          content_type: baseCtx.content_type,
          market_region: baseCtx.market_region,
          page_locale: baseCtx.page_locale,
          traffic_intent: baseCtx.traffic_intent,
          conversion_type: "rfq_submit",
          ceramic_material: rfqForm.querySelector('select[name="ceramic_material"]') ? material : undefined,
          project_stage: rfqForm.querySelector('select[name="target_stage"]') ? stage : undefined,
          application_category: rfqForm.querySelector('select[name="application"]') ? app : undefined,
          quantity_band: rfqForm.querySelector('select[name="quantity"], select[name="quantity_phase"]') ? quantity : undefined
        };

        trackRfq("generate_lead", conversionPayload);
      } else {
        trackRfq("rfq_submit_error", { error_type: "provider_rejected" });
        const msg = result.message || "Failed to transmit inquiry.";
        if (msg.toLowerCase().includes("access key") || msg.toLowerCase().includes("invalid")) {
          showAlert(
            alertContainer,
            "warning",
            L.standby
          );
        } else {
          showAlert(alertContainer, "danger", `<strong>${L.errorPrefix}</strong> ${msg}. ${L.errorSuffix}`);
        }
      }
    } catch (err) {
      trackRfq("rfq_submit_error", { error_type: "request_failed" });
      console.error("Submission error:", err);
      showAlert(
        alertContainer,
        "danger",
        L.network
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });

  function appendHiddenField(form, name, value) {
    if (!value) return;
    let input = form.querySelector(`input[name="${name}"]`);
    if (!input) {
      input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      form.appendChild(input);
    }
    input.value = value;
  }

  function createAlertContainer(form) {
    const div = document.createElement("div");
    div.id = "rfqAlertContainer";
    div.className = "mb-4";
    form.parentNode.insertBefore(div, form);
    return div;
  }

  function showAlert(container, type, message) {
    container.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;
    container.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function hideAlert(container) {
    container.innerHTML = "";
  }
});
