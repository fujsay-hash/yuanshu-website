(() => {
  const hostname = window.location.hostname;
  const isLocal =
    window.location.protocol === "file:" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);

  const robots = document.querySelector('meta[name="robots"]');

  // Local previews and private-network deployments must never be indexed.
  if (isLocal) {
    if (robots) robots.setAttribute("content", "noindex,nofollow,noarchive");
    return;
  }

  // Resolve against the deployment directory so the same code works at a
  // domain root or inside a subdirectory without hard-coding a production host.
  const pageUrl = new URL("./", window.location.href).href;
  const absolute = (path) => new URL(path, pageUrl).href;

  let canonical = document.querySelector('link[rel="canonical"][data-seo-dynamic]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    canonical.dataset.seoDynamic = "";
    document.head.append(canonical);
  }
  canonical.href = pageUrl;

  let ogUrl = document.querySelector('meta[property="og:url"][data-seo-dynamic]');
  if (!ogUrl) {
    ogUrl = document.createElement("meta");
    ogUrl.setAttribute("property", "og:url");
    ogUrl.dataset.seoDynamic = "";
    document.head.append(ogUrl);
  }
  ogUrl.content = pageUrl;

  document.querySelectorAll("[data-seo-image]").forEach((element) => {
    element.setAttribute("content", absolute(element.getAttribute("content")));
  });

  if (window.location.protocol === "https:") {
    const secureImage = document.createElement("meta");
    secureImage.setAttribute("property", "og:image:secure_url");
    secureImage.content = absolute("assets/images/yuanshu-og.png");
    document.head.append(secureImage);
  }
})();
