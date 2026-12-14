"use strict";
(() => {
  // scripts/icons.ts
  var ICONS = {
    computer: "images/xp-icons/computer.png",
    folder: "images/xp-icons/folder.png",
    pictures: "images/xp-icons/pictures.png",
    game: "images/xp-icons/game.png",
    document: "images/xp-icons/document.png",
    mail: "images/xp-icons/mail.png",
    messenger: "images/xp-icons/messenger.png",
    contacts: "images/xp-icons/contacts.png",
    web: "images/xp-icons/web.png",
    flag: "images/xp/flag.png"
  };
  function icon(name, size = 16) {
    return `<img class="xp-icon" src="${ICONS[name]}" width="${size}" height="${size}" alt="">`;
  }

  // scripts/util.ts
  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }
  async function fetchText(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  }
  function parseToml(text) {
    const result = {};
    let current = "";
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      const section = line.match(/^\[([^\]]+)\]$/);
      if (section) {
        current = section[1];
        if (!result[current]) result[current] = {};
        continue;
      }
      const pair = line.match(/^(\w+)\s*=\s*(.+)$/);
      if (pair && current) result[current][pair[1]] = parseTomlValue(pair[2]);
    }
    return result;
  }
  function parseTomlValue(raw) {
    if (raw.startsWith("[")) return raw.slice(1, -1).split(",").map((part) => part.trim().replace(/"/g, ""));
    if (raw === "true") return true;
    if (raw === "false") return false;
    return raw.replace(/^"|"$/g, "");
  }

  // scripts/social-ribbon.ts
  function parseContactsToml(text) {
    const config = { profile: {}, social: {}, ribbon: { order: [] } };
    for (const [section, values] of Object.entries(parseToml(text))) {
      if (section === "profile") Object.assign(config.profile, values);
      else if (section === "ribbon") {
        const order = values.order;
        if (Array.isArray(order)) config.ribbon.order = order;
      } else if (section.startsWith("social.")) config.social[section.slice("social.".length)] = values;
    }
    return config;
  }

  // scripts/dom.ts
  function element(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Required element #${id} was not found`);
    return node;
  }
  function setMaximizeGlyph(button, maximized) {
    button.setAttribute("aria-label", maximized ? "Restore window" : "Maximize window");
    const glyph = button.querySelector("span");
    if (glyph) glyph.className = maximized ? "xp-glyph-restore" : "xp-glyph-max";
  }

  // scripts/engines.ts
  var ENGINES = {
    "unity": { key: "unity", label: "Unity", viewBox: "0 0 256 263", body: '<path fill="currentColor" d="m166.872 131.237l45.91-79.275l22.184 79.275l-22.185 79.256zm-22.376 12.874l45.916 79.262l-79.966-20.486l-57.77-58.776zm45.906-105.033l-45.906 79.275h-91.82l57.77-58.78zm65.539 65.18L227.933.06l-104.54 27.925l-15.475 27.207l-31.401-.225L0 131.244l76.517 76.259h.003l31.388-.232l15.497 27.207l104.528 27.92L255.94 158.22l-15.906-26.982z"/>' },
    "unreal engine": { key: "unreal", label: "Unreal Engine", viewBox: "0 0 256 256", body: '<path d="M127.992 0A127.99 127.99 0 0 1 256 127.992c.004 70.693-57.3 128.004-127.992 128.008S.004 198.7 0 128.008C-.004 58.022 56.16 1.152 125.875.018zm47.015 14.463C129.09-4.557 76.234 5.958 41.091 41.104s-45.655 88-26.633 133.919c19.023 45.917 63.832 75.855 113.534 75.851c67.863-.004 122.874-55.019 122.874-122.882c0-49.702-29.94-94.51-75.859-113.529m-58.624 36.071C105.668 56.641 99.64 66.61 99.64 74.977c0 7.513 2.54 10.32 5.198 10.99l.285.064l.143.026l.285.04q.5.057.987.031l.277-.02l.273-.031l.134-.02l.266-.047l.26-.057l.255-.066l.248-.074l.24-.082l.233-.088l.223-.095l.215-.1l.204-.106l.193-.109l.182-.113l.17-.115l.158-.117l.074-.06v77.647a12.6 12.6 0 0 0 1.57 2.739a11.45 11.45 0 0 0 9.395 4.741c2.53 0 5.294-.9 7.9-2.139l.648-.316q.645-.324 1.271-.667l.62-.347l.609-.354l.594-.358l.58-.36l.564-.36l.547-.36l.528-.356l.753-.523l.704-.504l.648-.48l.59-.447l.526-.41l.843-.677l.718-.604V97.819c0-6.397-4.82-14.129-9.647-16.766l.462-.065l.547-.059l.572-.044l.5-.028l.555-.018l.607-.005l.43.005l.452.013l.469.022l.486.032l.502.043l.517.055q.261.031.53.069l.541.082q.138.022.275.047l.557.105c2.434.49 5.111 1.447 7.557 3.233l.28.21a58 58 0 0 1 4.13-4.545c8.03-7.889 15.834-12.951 23.208-16.323l.98-.44a74 74 0 0 1 5.299-2.085l.945-.324q.471-.158.939-.308l.933-.294q.465-.142.927-.279l.92-.265l.459-.127l.91-.246l.906-.233l.898-.222l.891-.21l.885-.2l.877-.19l.871-.182l.863-.172l.857-.164l1.27-.232l-.524.43l-.54.459l-.702.617l-.623.565l-.698.649l-.503.478l-.53.515l-.556.55l-.579.586l-.6.62l-.306.323l-.628.67q-.475.516-.969 1.068l-.661.752q-.5.576-1.01 1.187l-.683.83c-6.163 7.606-12.863 18.875-12.863 31.93l.009 4.9l.062 12.098l.392 44.887c4.434 4.259 9.975 3.12 15.878-.607l.623-.401l.625-.42q.314-.215.627-.438l.63-.455l.631-.47l.634-.487l.634-.5l.636-.516l.638-.528l.638-.541l.639-.553l.64-.564l.639-.574l.64-.584l.96-.892l.96-.91l.957-.925l.637-.623l1.272-1.262l1.39-1.402l1.382-1.411l.344-.353a46 46 0 0 1-.142.658l-.16.697q-.085.359-.18.734l-.2.77l-.109.398l-.232.821l-.254.853l-.277.884c-4.081 12.737-15.166 34.347-41.767 46.917l-12.56-14.129l-21.192 21.32a78.27 78.27 0 0 1-61.9-31.752a30.5 30.5 0 0 0 6.938 1.303l.186.002l.374-.004l.187-.006l.373-.021l.373-.035c2.974-.33 5.736-1.981 5.736-7V111.32a9.466 9.466 0 0 0-11.604-9.552l-.31.078c-3.489.798-6.728 4.407-9.456 8.729l-.476.77q-.234.387-.464.781l-.454.792l-.442.798l-.43.803l-.418.806l-.406.804l-.392.801l-.38.796l-.543 1.177l-.344.77l-.49 1.126l-.457 1.085l-.422 1.035l-.387.975l-.35.908l-.408 1.09l-.338.934l-.457 1.316l-.148.447a77.9 77.9 0 0 1 26.97-59.703c11.693-9.909 23.17-14.634 32.846-16.987l.962-.228l.95-.212l.936-.198l.463-.093l.917-.178l.454-.083l.896-.158l.882-.146z"/><circle cx="128" cy="128" r="116" fill="none" stroke="currentColor" stroke-width="24"/>' },
    "godot": { key: "godot", label: "Godot", viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M9.56.683c-1.096.244-2.181.583-3.199 1.095c.023.898.081 1.758.2 2.632c-.396.253-.81.47-1.179.766c-.375.288-.758.564-1.097.902A21 21 0 0 0 2.15 4.836C1.353 5.693.608 6.62 0 7.655c.458.74.936 1.435 1.452 2.094h.014v6.356q.018 0 .035.003l3.896.376a.42.42 0 0 1 .378.39l.12 1.72l3.4.241l.234-1.587a.42.42 0 0 1 .415-.358h4.111c.208 0 .385.152.415.358l.234 1.587l3.4-.242l.12-1.72a.42.42 0 0 1 .377-.389l3.896-.376l.035-.003v-.507h.002V9.75h.014c.516-.66.994-1.353 1.452-2.094c-.608-1.036-1.354-1.961-2.151-2.82c-.74.372-1.457.793-2.135 1.242c-.34-.337-.721-.613-1.096-.901c-.37-.296-.785-.514-1.179-.767c.117-.874.175-1.734.2-2.632c-1.018-.512-2.102-.85-3.199-1.095a23 23 0 0 0-1.187 2.312a8 8 0 0 0-1.246-.099h-.016c-.417.005-.832.03-1.246.1A23 23 0 0 0 9.557.682zM6.476 9.989a2.349 2.349 0 1 1 .001 4.697a2.349 2.349 0 0 1 0-4.697m11.05 0a2.349 2.349 0 1 1-.001 4.697a2.349 2.349 0 0 1 0-4.697m-10.824.93a1.559 1.559 0 1 0 0 3.118a1.559 1.559 0 0 0 0-3.118m10.598 0a1.558 1.558 0 1 0 0 3.116a1.558 1.558 0 0 0 0-3.116m-5.3.453c.417 0 .757.308.757.687v2.162c0 .38-.339.687-.757.687s-.756-.308-.756-.687V12.06c0-.379.339-.687.756-.687M1.46 16.947c.001.377.005.79.005.871c0 3.702 4.695 5.48 10.527 5.5h.014c5.833-.02 10.526-1.798 10.526-5.5c0-.084.005-.495.007-.87l-3.502.338l-.121 1.729a.42.42 0 0 1-.39.39l-4.18.296a.42.42 0 0 1-.416-.358l-.238-1.614h-3.386l-.238 1.614a.42.42 0 0 1-.445.357l-4.151-.296a.42.42 0 0 1-.39-.39l-.12-1.729l-3.504-.337z"/>' },
    "source engine": { key: "source", label: "Source Engine", viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M19.865.716h-.26L7.64.784a12.76 12.76 0 0 0-7.01 1.69l.002.001A1.211 1.211 0 0 0 1.21 4.75c.35 0 .662-.148.883-.383a10.32 10.32 0 0 1 8.818-.462c5.275 2.165 7.805 8.22 5.64 13.495a10.3 10.3 0 0 1-2.495 3.613l.01.013a1.21 1.21 0 1 0 1.63 1.69a12.6 12.6 0 0 0 3.04-4.419c.05-.118 4.952-12.06 4.964-12.093A3.99 3.99 0 0 0 21.522.996c-.55-.226-1.064-.278-1.657-.28M6.067 6.851c-2.635 0-5.342.807-5.342 3.941c0 2.16 1.946 2.85 3.893 3.277c2.422.522 3.823.878 3.823 1.9c0 1.187-1.235 1.567-2.208 1.567c-1.33 0-2.564-.594-2.588-2.066H.44c.143 3.252 2.92 4.32 5.77 4.32c2.801 0 5.603-1.044 5.603-4.273c0-2.28-1.923-2.992-3.894-3.443c-1.923-.45-3.823-.617-3.823-1.828c0-.997 1.116-1.14 1.877-1.14c1.21 0 2.207.357 2.302 1.662h3.205c-.26-3.015-2.73-3.917-5.413-3.917"/>' }
  };
  function engineIcon(name) {
    if (!name) return null;
    return ENGINES[name.trim().toLowerCase()] ?? null;
  }

  // scripts/lang-icons.ts
  var LANG_ICONS = {
    "typescript": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75q.918 0 1.627.111a6.4 6.4 0 0 1 1.306.34v2.458a4 4 0 0 0-.643-.361a5 5 0 0 0-.717-.26a5.5 5.5 0 0 0-1.426-.2q-.45 0-.819.086a2.1 2.1 0 0 0-.623.242q-.254.156-.393.374a.9.9 0 0 0-.14.49q0 .294.156.529q.156.234.443.444c.287.21.423.276.696.41q.41.203.926.416q.705.296 1.266.628q.561.333.963.753q.402.418.614.957q.213.538.214 1.253q0 .986-.373 1.656a3 3 0 0 1-1.012 1.085a4.4 4.4 0 0 1-1.487.596q-.85.18-1.79.18a10 10 0 0 1-1.84-.164a5.5 5.5 0 0 1-1.512-.493v-2.63a5.03 5.03 0 0 0 3.237 1.2q.5 0 .872-.09q.373-.09.623-.25q.249-.162.373-.38a1.02 1.02 0 0 0-.074-1.089a2.1 2.1 0 0 0-.537-.5a5.6 5.6 0 0 0-.807-.444a28 28 0 0 0-1.007-.436q-1.377-.575-2.053-1.405t-.676-2.005q0-.92.369-1.582q.368-.662 1.004-1.089a4.5 4.5 0 0 1 1.47-.629a7.5 7.5 0 0 1 1.77-.201m-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"/>' },
    "javascript": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M0 0h24v24H0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873c-.736-.345-1.554-.585-1.797-1.14c-.091-.33-.105-.51-.046-.705c.15-.646.915-.84 1.515-.66c.39.12.75.42.976.9c1.034-.676 1.034-.676 1.755-1.125c-.27-.42-.404-.601-.586-.78c-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005c-1.14 1.291-.811 3.541.569 4.471c1.365 1.02 3.361 1.244 3.616 2.205c.24 1.17-.87 1.545-1.966 1.41c-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109c1.74 1.756 6.09 1.666 6.871-1.004c.029-.09.24-.705.074-1.65zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805c0 1.232.063 2.363-.138 2.711c-.33.689-1.18.601-1.566.48c-.396-.196-.597-.466-.83-.855c-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517c.855.51 2.004.675 3.207.405c.783-.226 1.458-.691 1.811-1.411c.51-.93.402-2.07.397-3.346c.012-2.054 0-4.109 0-6.179z"/>' },
    "cpp": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91s.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69s.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91M12 19.11c-3.92 0-7.109-3.19-7.109-7.11s3.19-7.11 7.11-7.11a7.13 7.13 0 0 1 6.156 3.553l-3.076 1.78a3.57 3.57 0 0 0-3.08-1.78A3.56 3.56 0 0 0 8.444 12A3.56 3.56 0 0 0 12 15.555a3.57 3.57 0 0 0 3.08-1.778l3.078 1.78A7.14 7.14 0 0 1 12 19.11m7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z"/>' },
    "c": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M16.592 9.196s-.354-3.298-3.627-3.39c-3.274-.09-4.955 2.474-4.955 6.14s1.858 6.597 5.045 6.597c3.184 0 3.538-3.665 3.538-3.665l6.104.365s.36 3.31-2.196 5.836c-2.552 2.524-5.69 2.937-7.876 2.92c-2.19-.016-5.226.035-8.16-2.97c-2.938-3.01-3.436-5.93-3.436-8.8s.556-6.67 4.047-9.55C7.444.72 9.849 0 12.254 0c10.042 0 10.717 9.26 10.717 9.26z"/>' },
    "csharp": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M1.194 7.543v8.913c0 1.103.588 2.122 1.544 2.674l7.718 4.456a3.09 3.09 0 0 0 3.088 0l7.718-4.456a3.09 3.09 0 0 0 1.544-2.674V7.543a3.08 3.08 0 0 0-1.544-2.673L13.544.414a3.09 3.09 0 0 0-3.088 0L2.738 4.87a3.09 3.09 0 0 0-1.544 2.673m5.403 2.914v3.087a.77.77 0 0 0 .772.772a.773.773 0 0 0 .772-.772a.773.773 0 0 1 1.317-.546a.78.78 0 0 1 .226.546a2.314 2.314 0 1 1-4.631 0v-3.087c0-.615.244-1.203.679-1.637a2.31 2.31 0 0 1 3.274 0c.434.434.678 1.023.678 1.637a.77.77 0 0 1-.226.545a.767.767 0 0 1-1.091 0a.77.77 0 0 1-.226-.545a.77.77 0 0 0-.772-.772a.77.77 0 0 0-.772.772m12.35 3.087a.77.77 0 0 1-.772.772h-.772v.772a.773.773 0 0 1-1.544 0v-.772h-1.544v.772a.773.773 0 0 1-1.317.546a.78.78 0 0 1-.226-.546v-.772H12a.771.771 0 1 1 0-1.544h.772v-1.543H12a.77.77 0 1 1 0-1.544h.772v-.772a.773.773 0 0 1 1.317-.546a.78.78 0 0 1 .226.546v.772h1.544v-.772a.773.773 0 0 1 1.544 0v.772h.772a.772.772 0 0 1 0 1.544h-.772v1.543h.772a.776.776 0 0 1 .772.772m-3.088-2.315h-1.544v1.543h1.544z"/>' },
    "python": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="m14.25.18l.9.2l.73.26l.59.3l.45.32l.34.34l.25.34l.16.33l.1.3l.04.26l.02.2l-.01.13V8.5l-.05.63l-.13.55l-.21.46l-.26.38l-.3.31l-.33.25l-.35.19l-.35.14l-.33.1l-.3.07l-.26.04l-.21.02H8.77l-.69.05l-.59.14l-.5.22l-.41.27l-.33.32l-.27.35l-.2.36l-.15.37l-.1.35l-.07.32l-.04.27l-.02.21v3.06H3.17l-.21-.03l-.28-.07l-.32-.12l-.35-.18l-.36-.26l-.36-.36l-.35-.46l-.32-.59l-.28-.73l-.21-.88l-.14-1.05l-.05-1.23l.06-1.22l.16-1.04l.24-.87l.32-.71l.36-.57l.4-.44l.42-.33l.42-.24l.4-.16l.36-.1l.32-.05l.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75l-.02-.37l.05-.34l.11-.31l.17-.28l.25-.26l.31-.23l.38-.2l.44-.18l.51-.15l.58-.12l.64-.1l.71-.06l.77-.04l.84-.02l1.27.05zm-6.3 1.98l-.23.33l-.08.41l.08.41l.23.34l.33.22l.41.09l.41-.09l.33-.22l.23-.34l.08-.41l-.08-.41l-.23-.33l-.33-.22l-.41-.09l-.41.09zm13.09 3.95l.28.06l.32.12l.35.18l.36.27l.36.35l.35.47l.32.59l.28.73l.21.88l.14 1.04l.05 1.23l-.06 1.23l-.16 1.04l-.24.86l-.32.71l-.36.57l-.4.45l-.42.33l-.42.24l-.4.16l-.36.09l-.32.05l-.24.02l-.16-.01h-8.22v.82h5.84l.01 2.76l.02.36l-.05.34l-.11.31l-.17.29l-.25.25l-.31.24l-.38.2l-.44.17l-.51.15l-.58.13l-.64.09l-.71.07l-.77.04l-.84.01l-1.27-.04l-1.07-.14l-.9-.2l-.73-.25l-.59-.3l-.45-.33l-.34-.34l-.25-.34l-.16-.33l-.1-.3l-.04-.25l-.02-.2l.01-.13v-5.34l.05-.64l.13-.54l.21-.46l.26-.38l.3-.32l.33-.24l.35-.2l.35-.14l.33-.1l.3-.06l.26-.04l.21-.02l.13-.01h5.84l.69-.05l.59-.14l.5-.21l.41-.28l.33-.32l.27-.35l.2-.36l.15-.36l.1-.35l.07-.32l.04-.28l.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33l-.08.41l.08.41l.23.33l.33.23l.41.08l.41-.08l.33-.23l.23-.33l.08-.41l-.08-.41l-.23-.33l-.33-.23l-.41-.08l-.41.08z"/>' },
    "gdscript": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M9.56.683c-1.096.244-2.181.583-3.199 1.095c.023.898.081 1.758.2 2.632c-.396.253-.81.47-1.179.766c-.375.288-.758.564-1.097.902A21 21 0 0 0 2.15 4.836C1.353 5.693.608 6.62 0 7.655c.458.74.936 1.435 1.452 2.094h.014v6.356q.018 0 .035.003l3.896.376a.42.42 0 0 1 .378.39l.12 1.72l3.4.241l.234-1.587a.42.42 0 0 1 .415-.358h4.111c.208 0 .385.152.415.358l.234 1.587l3.4-.242l.12-1.72a.42.42 0 0 1 .377-.389l3.896-.376l.035-.003v-.507h.002V9.75h.014c.516-.66.994-1.353 1.452-2.094c-.608-1.036-1.354-1.961-2.151-2.82c-.74.372-1.457.793-2.135 1.242c-.34-.337-.721-.613-1.096-.901c-.37-.296-.785-.514-1.179-.767c.117-.874.175-1.734.2-2.632c-1.018-.512-2.102-.85-3.199-1.095a23 23 0 0 0-1.187 2.312a8 8 0 0 0-1.246-.099h-.016c-.417.005-.832.03-1.246.1A23 23 0 0 0 9.557.682zM6.476 9.989a2.349 2.349 0 1 1 .001 4.697a2.349 2.349 0 0 1 0-4.697m11.05 0a2.349 2.349 0 1 1-.001 4.697a2.349 2.349 0 0 1 0-4.697m-10.824.93a1.559 1.559 0 1 0 0 3.118a1.559 1.559 0 0 0 0-3.118m10.598 0a1.558 1.558 0 1 0 0 3.116a1.558 1.558 0 0 0 0-3.116m-5.3.453c.417 0 .757.308.757.687v2.162c0 .38-.339.687-.757.687s-.756-.308-.756-.687V12.06c0-.379.339-.687.756-.687M1.46 16.947c.001.377.005.79.005.871c0 3.702 4.695 5.48 10.527 5.5h.014c5.833-.02 10.526-1.798 10.526-5.5c0-.084.005-.495.007-.87l-3.502.338l-.121 1.729a.42.42 0 0 1-.39.39l-4.18.296a.42.42 0 0 1-.416-.358l-.238-1.614h-3.386l-.238 1.614a.42.42 0 0 1-.445.357l-4.151-.296a.42.42 0 0 1-.39-.39l-.12-1.729l-3.504-.337z"/>' },
    "rust": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="m23.835 11.703l-1.008-.623l-.028-.294l.866-.807a.348.348 0 0 0-.116-.578l-1.106-.414a9 9 0 0 0-.087-.285l.69-.96a.346.346 0 0 0-.226-.544l-1.166-.19a9 9 0 0 0-.14-.261l.49-1.076a.34.34 0 0 0-.028-.336a.35.35 0 0 0-.3-.154l-1.185.041a7 7 0 0 0-.188-.227l.273-1.153a.347.347 0 0 0-.417-.417l-1.153.273l-.228-.188l.041-1.184a.344.344 0 0 0-.49-.328l-1.076.49l-.262-.14l-.19-1.167a.348.348 0 0 0-.545-.226l-.96.69a9 9 0 0 0-.285-.086L14.597.453a.348.348 0 0 0-.578-.116l-.807.867a9 9 0 0 0-.294-.028L12.295.168a.346.346 0 0 0-.59 0l-.623 1.008l-.294.028L9.98.337a.346.346 0 0 0-.578.116l-.414 1.106l-.285.086l-.959-.69a.348.348 0 0 0-.545.226l-.19 1.167a9 9 0 0 0-.262.14l-1.076-.49a.346.346 0 0 0-.49.328l.041 1.184a8 8 0 0 0-.228.187l-1.153-.272a.347.347 0 0 0-.417.417l.271 1.153l-.186.227l-1.184-.042a.346.346 0 0 0-.328.49l.49 1.077a9 9 0 0 0-.14.262l-1.166.19a.348.348 0 0 0-.226.544l.69.958l-.087.286l-1.106.414a.348.348 0 0 0-.116.578l.866.807a9 9 0 0 0-.028.294l-1.008.623a.344.344 0 0 0 0 .59l1.008.623q.012.147.028.294l-.866.807a.346.346 0 0 0 .116.578l1.106.415q.042.144.087.285l-.69.959a.345.345 0 0 0 .227.544l1.166.19q.069.132.14.262l-.49 1.076a.346.346 0 0 0 .328.49l1.183-.041q.093.115.187.227l-.27 1.154a.346.346 0 0 0 .416.417l1.153-.272q.113.096.228.187l-.041 1.184a.344.344 0 0 0 .49.327l1.076-.49q.13.073.262.14l.19 1.167a.348.348 0 0 0 .545.227l.959-.69a9 9 0 0 0 .285.086l.414 1.107a.345.345 0 0 0 .578.115l.808-.865l.294.03l.623 1.006a.347.347 0 0 0 .59 0l.623-1.007q.148-.013.294-.03l.807.866a.348.348 0 0 0 .578-.115l.414-1.107a9 9 0 0 0 .285-.087l.959.69a.345.345 0 0 0 .545-.226l.19-1.166l.262-.14l1.076.49a.347.347 0 0 0 .49-.328l-.041-1.184a7 7 0 0 0 .227-.187l1.153.272a.347.347 0 0 0 .417-.416l-.272-1.155q.095-.112.187-.227l1.184.041a.344.344 0 0 0 .328-.49l-.49-1.076q.072-.13.141-.262l1.166-.19a.348.348 0 0 0 .226-.544l-.69-.959l.087-.285l1.106-.414a.346.346 0 0 0 .116-.579l-.866-.807q.016-.147.028-.294l1.008-.624a.344.344 0 0 0 0-.589zm-6.742 8.355a.714.714 0 0 1 .299-1.396a.714.714 0 1 1-.3 1.396zm-.342-2.314a.65.65 0 0 0-.771.5l-.358 1.669a8.7 8.7 0 0 1-3.619.78a8.7 8.7 0 0 1-3.695-.815L7.95 18.21a.65.65 0 0 0-.772-.5l-1.473.317a9 9 0 0 1-.761-.898h7.167c.081 0 .136-.014.136-.088v-2.536c0-.074-.054-.088-.136-.088h-2.096v-1.608h2.268c.206 0 1.106.059 1.393 1.209c.09.353.288 1.504.424 1.873c.134.413.683 1.238 1.268 1.238h3.572a1 1 0 0 0 .13-.013a9 9 0 0 1-.813.952zm-9.914 2.28a.714.714 0 1 1-.3-1.396a.714.714 0 0 1 .3 1.396M4.117 8.997a.714.714 0 1 1-1.303.58a.714.714 0 0 1 1.304-.58m-.834 1.981l1.534-.682a.65.65 0 0 0 .33-.858l-.316-.715h1.244v5.602H3.567a8.8 8.8 0 0 1-.284-3.348zm6.734-.543V8.784h2.96c.153 0 1.08.177 1.08.87c0 .574-.712.78-1.296.78zm10.757 1.486q0 .329-.024.651h-.9c-.09 0-.127.059-.127.148v.413c0 .973-.548 1.184-1.03 1.238c-.457.052-.964-.191-1.027-.472c-.27-1.518-.72-1.843-1.43-2.403c.882-.56 1.799-1.386 1.799-2.492c0-1.193-.82-1.945-1.377-2.315c-.783-.516-1.65-.62-1.883-.62H5.468a8.77 8.77 0 0 1 4.907-2.77l1.098 1.152a.65.65 0 0 0 .918.02l1.227-1.173a8.78 8.78 0 0 1 6.004 4.276l-.84 1.898a.65.65 0 0 0 .33.859l1.618.718q.042.43.042.872zm-9.3-9.6a.713.713 0 1 1 .984 1.032a.714.714 0 0 1-.984-1.031m8.339 6.71a.71.71 0 0 1 .939-.362a.714.714 0 1 1-.94.364z"/>' },
    "wasm": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M14.745 0v.129a2.752 2.752 0 1 1-5.504 0V0H0v24h24V0zm-3.291 21.431l-1.169-5.783h-.02l-1.264 5.783H7.39l-1.824-8.497h1.59l1.088 5.783h.02l1.311-5.783h1.487l1.177 5.854h.02l1.242-5.854h1.561l-2.027 8.497zm8.755 0l-.542-1.891h-2.861l-.417 1.891h-1.59l2.056-8.497h2.509l2.5 8.497zm-2.397-6.403l-.694 3.118h2.159l-.796-3.118z"/>' },
    "cmake": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M11.769.066L.067 23.206l12.76-10.843zm11.438 23.868L7.471 17.587L0 23.934zm.793-.198L12.298.463l1.719 19.24zM12.893 12.959l-5.025 4.298l5.62 2.248z"/>' }
  };
  function langIcon(code) {
    const icon2 = LANG_ICONS[code];
    return icon2 ? `<svg class="tag-icon" viewBox="${icon2.viewBox}" aria-hidden="true">${icon2.body}</svg>` : "";
  }

  // scripts/software-icons.ts
  var SOFTWARE_ICONS = {
    "blender": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M12.51 13.214c.046-.8.438-1.506 1.03-2.006a3.42 3.42 0 0 1 2.212-.79c.85 0 1.631.3 2.211.79c.592.5.983 1.206 1.028 2.005c.045.823-.285 1.586-.865 2.153a3.4 3.4 0 0 1-2.374.938a3.4 3.4 0 0 1-2.376-.938c-.58-.567-.91-1.33-.865-2.152M7.35 14.831c.006.314.106.922.256 1.398a7.4 7.4 0 0 0 1.593 2.757a8.2 8.2 0 0 0 2.787 2.001a8.95 8.95 0 0 0 3.66.76a9 9 0 0 0 3.657-.772a8.3 8.3 0 0 0 2.785-2.01a7.4 7.4 0 0 0 1.592-2.762a7 7 0 0 0 .25-3.074a7.1 7.1 0 0 0-1.016-2.779a7.8 7.8 0 0 0-1.852-2.043h.002L13.566 2.55l-.02-.015c-.492-.378-1.319-.376-1.86.002c-.547.382-.609 1.015-.123 1.415l-.001.001l3.126 2.543l-9.53.01h-.013c-.788.001-1.545.518-1.695 1.172c-.154.665.38 1.217 1.2 1.22V8.9l4.83-.01l-8.62 6.617l-.034.025c-.813.622-1.075 1.658-.563 2.313c.52.667 1.625.668 2.447.004L7.414 14s-.069.52-.063.831zm12.09 1.741c-.97.988-2.326 1.548-3.795 1.55c-1.47.004-2.827-.552-3.797-1.538a4.5 4.5 0 0 1-1.036-1.622a4.28 4.28 0 0 1 .282-3.519a4.7 4.7 0 0 1 1.153-1.371c.942-.768 2.141-1.183 3.396-1.185c1.256-.002 2.455.41 3.398 1.175c.48.391.87.854 1.152 1.367a4.3 4.3 0 0 1 .522 1.706a4.2 4.2 0 0 1-.239 1.811a4.5 4.5 0 0 1-1.035 1.626"/>' },
    "substancepainter": { viewBox: "0 0 32 32", body: '<path fill="currentColor" fill-rule="evenodd" d="M5.667 0h20.666A5.667 5.667 0 0 1 32 5.667v19.866a5.667 5.667 0 0 1-5.667 5.667H5.667A5.667 5.667 0 0 1 0 25.533V5.667A5.667 5.667 0 0 1 5.667 0 M6.921 21.88V8.161q0-.15.13-.15q.342 0 .815-.01a436 436 0 0 1 2.179-.044q.612-.01 1.213-.01q1.63 0 2.748.407a4.8 4.8 0 0 1 1.792 1.095c.431.428.764.944.977 1.514c.2.553.302 1.138.3 1.727q0 1.718-.794 2.834a4.5 4.5 0 0 1-2.147 1.62a8.5 8.5 0 0 1-3.005.505q-.473 0-.665-.01q-.194-.012-.58-.011v4.229a.17.17 0 0 1-.193.193H7.07q-.15 0-.15-.172m2.963-11.292v4.444q.279.021.515.02h.709a5 5 0 0 0 1.534-.214a2.3 2.3 0 0 0 1.095-.708q.42-.494.419-1.374a2.17 2.17 0 0 0-.312-1.18a2 2 0 0 0-.933-.763a4 4 0 0 0-1.567-.268q-.516 0-.913.01a6 6 0 0 0-.547.033m15.157 9.34v1.76q0 .236-.172.28q-.424.132-.86.214q-.51.091-1.03.086q-1.395 0-2.19-.73t-.794-2.34v-5.324h-1.266q-.172 0-.172-.193v-2.125q0-.172.194-.172h1.266q.021-.365.054-.848q.032-.483.086-.966t.096-.783a.4.4 0 0 1 .065-.118a.23.23 0 0 1 .107-.075l2.554-.322q.082-.016.118.006c.029.014.033.051.033.122q-.044.495-.065 1.342l-.043 1.642h1.997q.128 0 .128.172v2.168a.13.13 0 0 1-.107.15H23v4.594q0 .73.248 1.041q.246.312.912.312a6 6 0 0 0 .709-.043a.14.14 0 0 1 .117.01q.054.032.054.14"/>' },
    "substancedesigner": { viewBox: "0 0 32 32", body: '<path fill="currentColor" fill-rule="evenodd" d="M26.333 0H5.667A5.667 5.667 0 0 0 0 5.667v19.866A5.667 5.667 0 0 0 5.667 31.2h20.666A5.667 5.667 0 0 0 32 25.533V5.667A5.667 5.667 0 0 0 26.333 0 M5.879 21.836V8.184a.157.157 0 0 1 .15-.172q.322-.021.945-.032q.622-.011 1.46-.022q.837-.01 1.781-.01q2.576 0 4.272.88a5.95 5.95 0 0 1 2.544 2.415q.848 1.535.848 3.53a7.9 7.9 0 0 1-.44 2.738a6.4 6.4 0 0 1-1.202 2.05a7.2 7.2 0 0 1-1.728 1.427a7.6 7.6 0 0 1-2.061.838a9 9 0 0 1-2.168.268h-1.6q-.848 0-1.577-.01a28 28 0 0 1-1.095-.033q-.13 0-.13-.215M8.84 10.588v8.887q.236 0 .43.01l.397.022q.204.012.461.011a5.8 5.8 0 0 0 1.91-.3a3.9 3.9 0 0 0 1.471-.902a4.05 4.05 0 0 0 .945-1.481a5.6 5.6 0 0 0 .333-1.997a5 5 0 0 0-.322-1.878a3.56 3.56 0 0 0-.934-1.352a3.8 3.8 0 0 0-1.46-.805a6.4 6.4 0 0 0-1.857-.258a20 20 0 0 0-1.374.043m17.475 3.585a5 5 0 0 0-1.277-.451a6.8 6.8 0 0 0-1.492-.172a2.8 2.8 0 0 0-.805.097a.72.72 0 0 0-.419.268a.7.7 0 0 0-.107.365a.57.57 0 0 0 .128.344c.126.146.279.267.451.354q.46.248.945.44a9.3 9.3 0 0 1 2.05.977c.437.275.798.655 1.052 1.105c.213.426.32.898.311 1.374a3.1 3.1 0 0 1-.515 1.771a3.4 3.4 0 0 1-1.492 1.191q-.978.43-2.415.43a8.7 8.7 0 0 1-1.814-.172a5.2 5.2 0 0 1-1.299-.43a.28.28 0 0 1-.15-.257V19.09a.13.13 0 0 1 .054-.118a.1.1 0 0 1 .118.01a5.3 5.3 0 0 0 1.588.655a6.8 6.8 0 0 0 1.567.204q.752 0 1.106-.193a.61.61 0 0 0 .354-.558q0-.279-.322-.537t-1.31-.622a8 8 0 0 1-1.9-.966a3.3 3.3 0 0 1-1.008-1.127a2.96 2.96 0 0 1-.311-1.364a3.1 3.1 0 0 1 .45-1.61a3.3 3.3 0 0 1 1.396-1.223q.944-.472 2.361-.473q.831-.006 1.653.119c.385.049.761.154 1.116.31a.2.2 0 0 1 .129.119a.6.6 0 0 1 .021.16v2.169a.14.14 0 0 1-.064.129a.14.14 0 0 1-.15 0"/>' },
    "zbrush": { viewBox: "0 0 512 512", body: '<path fill="currentColor" fill-rule="evenodd" d="M511.226 478.951c4.523-15.116-11.31-44.064-33.636-77.425c-58.472-84.53-166.298-129.453-224.974-121.029l.357-2.313c19.638-23.57 40.077-49.711 60.693-65.676c39.285 21.842 72.98 13.037 105.902-22.25c15.838-15.84 22.244-28.12 19.399-36.843c-4.807-14.418-16.373-21.359-34.707-21.178c-17.111.728-44.093 17.658-55.35 27.765c-40.404-18.156-69.242-28.836-86.685-31.862c-65.852-11.747-122.807 9.259-170.686 62.828c-25.808 29.368-37.554 46.455-35.062 51.441c2.104 2.822 8.543 2.164 15.306 1.246c16.233-4.654 53.98-17.528 53.93-25.276c.258-21.375 1.175-32.374 25.63-49.48c36.166-23.641 63.414-22.392 108.037 9.966c16.2 11.212 29.277 19.518 36.573 23.607c-30.831 25.767-57.063 53.15-76.441 82.473c-77.375 19.718-187.678 79.842-215.897 150.399c-4.147 10.296-5.095 15.427-.89 17.976c43.981 18.15 144.037-40.706 206.64-120.494c60.097-6.83 229.085 12.168 217.68 66.207c-4.913 11.571-4.802 13.829-4.097 16.732c6.246 16.967 47.132 48.319 74.93 62.118c7.658 3.38 12.103 3.738 13.348 1.068M370.978 167.117c-3.715-2.432 18.803-13.31 35.243-16.017c16.48-2.593 24.896 4.407 18.863 10.325c-13.09 12.08-47.838 10.206-54.106 5.692M76.588 422.174c-20.278 11.09-38.95 19.1-45.741 8.187c-2.315-16.908 10.5-34.353 38.266-52.33c32.034-20.528 66.672-33.836 103.588-40.935l4.093.532c-27.154 32.638-62.155 62.862-100.206 84.546m43.607-239.925q-6.675 10.947-8.543 21.893c-1.246 5.874-2.85 9.966-4.984 12.283q-6.674 6.938-10.68 5.87c-1.779-.178-2.135-1.245-1.067-3.026c1.601-2.671 5.163-10.321 10.5-22.96c5.519-11.747 10.324-18.334 14.596-19.933c3.027-.891 3.027 1.067.178 5.873m103.767-50.193c17.263-.355 36.844 3.738 58.913 12.283c12.283 4.806 28.476 11.92 48.764 21.715c20.65 9.077 35.423 14.057 44.5 14.947c1.955 1.603 1.064 2.315-2.67 2.315c-16.728-.89-32.754-4.45-48.236-10.678l-43.958-20.467c-19.94-8.722-39.338-14.772-58.203-18.334c-1.425-.714-1.069-1.246.89-1.78m148.436 192.225c-24.025-11.925-51.255-20.111-81.691-24.917c-35.065-2.136-52.685-4.094-53.219-5.697c-.357-1.422 1.958-2.668 7.12-3.557c43.304-4.434 90.978 9.182 140.963 37.196c14.017 9.095 2.58 5.158-13.173-3.025m54.466 34.884c-3.379-3.739-4.27-4.983-3.025-4.093c6.05 3.916 12.283 9.967 18.863 18.334c9.793 12.102 12.818 22.248 9.438 30.61l-1.96 1.782c-1.601-.178-3.382-3.203-5.163-9.254c-3.477-16.164-3.18-20.895-18.153-37.379m22.25 63.363c-3.686-8.116.79-15.034 5.87-6.763l12.639 18.866c1.781 2.317 1.955 3.561.708 3.384c-5.09.035-14.84-7.683-19.216-15.487M270.419 52.497c-6.767 10.502-9.258 20.648-7.303 30.435c1.78 9.256 6.942 16.552 15.663 21.713c8.368 5.164 21.36 6.942 39.34 5.519c22.959-1.603 34.526-6.409 34.707-14.241c1.244-12.99-3.742-27.23-14.954-42.358c-12.103-16.197-25.095-23.673-39.16-22.07c-10.856 1.423-20.287 8.365-28.293 21.002m29.54 5.34c-3.837-3.13-2.43-8.864 1.78-11.214l7.477.534c3.026 1.958 5.16 4.273 6.232 7.299c2.928 8.62-9.946 7.12-15.49 3.381m33.817 37.376c1.961.534 2.67 1.427 2.496 2.317c-.354 1.6-3.742 2.667-9.967 3.199l-8.722-.532c-5.16-1.158.922-5.84 9.612-5.694z" clip-rule="evenodd"/>' }
  };
  function softwareIcon(code) {
    const icon2 = SOFTWARE_ICONS[code];
    return icon2 ? `<svg class="tag-icon" viewBox="${icon2.viewBox}" aria-hidden="true">${icon2.body}</svg>` : "";
  }

  // scripts/tag-icons.ts
  var TAG_ICONS = {
    "gumroad": { viewBox: "0 0 24 24", body: '<path fill="currentColor" d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12a12 12 0 0 0 12-12A12 12 0 0 0 12 0m-.007 5.12c4.48 0 5.995 3.025 6.064 4.744h-3.239c-.069-.962-.897-2.406-2.896-2.406c-2.136 0-3.514 1.857-3.514 4.126s1.378 4.125 3.514 4.125c1.93 0 2.758-1.512 3.103-3.025h-3.103v-1.238h6.509v6.327h-2.855v-3.989c-.207 1.444-1.102 4.264-4.617 4.264c-3.516 0-5.584-2.82-5.584-6.326c0-3.645 2.276-6.602 6.618-6.602"/>' }
  };
  function brandIcon(key) {
    const icon2 = TAG_ICONS[key];
    return icon2 ? `<svg class="tag-icon" viewBox="${icon2.viewBox}" aria-hidden="true">${icon2.body}</svg>` : "";
  }

  // scripts/portfolio-common.ts
  var PROJECT_LINKS = {
    demo: "Demo",
    github: "GitHub",
    artstation: "ArtStation",
    store: "Store"
  };
  function isProjectLink(field) {
    return field in PROJECT_LINKS;
  }
  var LINK_SITES = {
    "steampowered.com": { label: "Steam", key: "steam", icon: "fa-brands fa-steam" },
    "steamcommunity.com": { label: "Steam", key: "steam", icon: "fa-brands fa-steam" },
    "itch.io": { label: "itch.io", key: "itch", icon: "fa-brands fa-itch-io" },
    "github.com": { label: "GitHub", key: "github", icon: "fa-brands fa-github" },
    "github.io": { label: "GitHub Pages", key: "githubpages", icon: "fa-brands fa-github" },
    "artstation.com": { label: "ArtStation", key: "artstation", icon: "fa-brands fa-artstation" },
    "fab.com": { label: "Fab", key: "fab", favicon: "/images/brands/fab.svg" },
    "blendermarket.com": { label: "SuperHive", key: "superhive", favicon: "/images/brands/superhive-mask.svg", mask: true },
    "superhivemarket.com": { label: "SuperHive", key: "superhive", favicon: "/images/brands/superhive-mask.svg", mask: true },
    "gumroad.com": { label: "Gumroad", key: "gumroad", brand: "gumroad" },
    "gamebanana.com": { label: "GameBanana", key: "gamebanana", favicon: "/images/brands/gamebanana.png" },
    "youtube.com": { label: "YouTube", key: "youtube", icon: "fa-brands fa-youtube" },
    "youtu.be": { label: "YouTube", key: "youtube", icon: "fa-brands fa-youtube" },
    "reddit.com": { label: "Reddit", key: "reddit", icon: "fa-brands fa-reddit" }
  };
  function siteFor(url) {
    let host;
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return null;
    }
    for (const [suffix, site] of Object.entries(LINK_SITES)) {
      if (host === suffix || host.endsWith(`.${suffix}`)) return site;
    }
    return null;
  }
  function safeUrl(value) {
    return /^(?:https?:\/\/|(?:images|audio|content)\/)/i.test(value) ? escapeHtml(value) : "";
  }
  function linkTag(field, url) {
    const site = siteFor(url);
    const key = site?.key ?? field;
    const label = site?.label ?? PROJECT_LINKS[field];
    const icon2 = site?.brand ? brandIcon(site.brand) : site?.favicon ? site.mask ? `<span class="tag-icon tag-icon-mask" style="--tag-mask:url('${site.favicon}')" aria-hidden="true"></span>` : `<img class="tag-icon" src="${site.favicon}" alt="" aria-hidden="true">` : site?.icon ? `<i class="${site.icon}" aria-hidden="true"></i>` : "";
    return `<a class="tag tag-link tag-${key}" href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${icon2}${label}</a>`;
  }
  var LANGUAGE_LABELS = { typescript: "TS", javascript: "JS" };
  function languageCode(language) {
    return language.toLowerCase().replace("c++", "cpp").replace("c#", "csharp");
  }
  function softwareCode(software) {
    return software.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function parseMarkdown(markdown) {
    const sections2 = markdown.split(/^## /m);
    const projects = [];
    for (const section of sections2.slice(1)) {
      const project = { title: "", description: "", media: "" };
      for (const line of section.split(/\r?\n/)) {
        const match = line.match(/^- (\w+):\s*(.*)$/);
        if (!match) continue;
        const field = match[1].toLowerCase();
        const value = match[2];
        if (isProjectLink(field)) {
          project[field] = value;
          continue;
        }
        switch (field) {
          case "title":
            project.title = value;
            break;
          case "description":
            project.description = value;
            break;
          case "media":
            project.media = value.startsWith("[") ? value.slice(1, -1).split(",").map((s) => s.trim()) : value;
            break;
          case "engine":
            project.engine = value;
            break;
          case "private":
            project.private = value.toLowerCase() === "true";
            break;
          case "languages":
            project.languages = value.split(",").map((s) => s.trim()).filter(Boolean);
            break;
          case "software":
            project.software = value.split(",").map((s) => s.trim()).filter(Boolean);
            break;
          case "priority": {
            const priority = Number(value);
            if (Number.isFinite(priority)) project.priority = priority;
            break;
          }
        }
      }
      if (project.title) projects.push(project);
    }
    return { projects, intro: sections2[0].split("\n").slice(1).join("\n").trim() };
  }
  function parseSimpleToml(text) {
    const result = {};
    for (const [section, values] of Object.entries(parseToml(text))) {
      result[section] = {};
      for (const [key, value] of Object.entries(values)) {
        if (typeof value === "string") result[section][key] = value;
      }
    }
    return result;
  }
  function createCarousel(images, id) {
    return `<div class="carousel-container" id="carousel-${id}">${images.map((image, i) => `<img src="${safeUrl(image)}" alt="Project view ${i + 1}" class="carousel-image ${i === 0 ? "active" : ""}">`).join("")}
        <button class="carousel-nav carousel-prev" data-carousel-step="-1" aria-label="Previous image">&lt;</button>
        <button class="carousel-nav carousel-next" data-carousel-step="1" aria-label="Next image">&gt;</button>
        <div class="carousel-dots">${images.map((_, i) => `<button class="carousel-dot ${i === 0 ? "active" : ""}" data-carousel-index="${i}" aria-label="Show image ${i + 1}"></button>`).join("")}</div></div>`;
  }
  function renderMedia(project, id) {
    const media = project.media;
    if (!media) return `<div class="media-placeholder" role="img" aria-label="${escapeHtml(project.title)}"></div>`;
    if (Array.isArray(media)) return createCarousel(media, id);
    const title = escapeHtml(project.title);
    if (/\.(mp4|webm|mov|ogv)(\?.*)?$/i.test(media)) return `<video src="${safeUrl(media)}" aria-label="${title}" autoplay muted loop playsinline controls></video>`;
    const youtube = media.match(/(?:youtu\.be\/|[?&]v=|youtube\.com\/embed\/)([\w-]+)/);
    if (youtube) return `<iframe title="${title}" src="https://www.youtube.com/embed/${youtube[1]}" allowfullscreen></iframe>`;
    const sketchfab = media.match(/sketchfab\.com\/models\/([\w-]+)/);
    if (sketchfab) return `<iframe title="${title}" src="https://sketchfab.com/models/${sketchfab[1]}/embed?autostart=0" data-autoplay-url="https://sketchfab.com/models/${sketchfab[1]}/embed?autostart=1" allowfullscreen></iframe>`;
    return `<img src="${safeUrl(media)}" alt="${title}" loading="lazy">`;
  }
  function createUnifiedProjectCard(project, id, options = {}) {
    const hasStore = Boolean(project.store);
    const links = (options.badgeOrder ?? ["private", "demo", "github"]).flatMap((key) => {
      if (key === "private") return [];
      const url = project[key];
      return url ? [linkTag(key, url)] : [];
    });
    const linkTags = [...options.multiBadge ? links : links.slice(0, 1), project.store ? linkTag("store", project.store) : ""].filter(Boolean).join("");
    const privateTag = project.private && !hasStore ? '<span class="tag tag-label private-tag"><i class="fa-solid fa-lock" aria-hidden="true"></i>Private</span>' : "";
    const languages = options.showLanguageNotches ? (project.languages ?? []).slice(0, 3).map((language) => {
      const label = LANGUAGE_LABELS[language.toLowerCase()] ?? language;
      const code = languageCode(language);
      return `<span class="tag tag-label language-notch language-${escapeHtml(code)}"${label === language ? "" : ` title="${escapeHtml(language)}"`}>${langIcon(code)}${escapeHtml(label)}</span>`;
    }).join("") : "";
    const software = options.showSoftwareNotches ? (project.software ?? []).map((name) => {
      const code = softwareCode(name);
      return `<span class="tag tag-label software-notch software-${escapeHtml(code)}">${softwareIcon(code)}${escapeHtml(name)}</span>`;
    }).join("") : "";
    const info = project.engine ? engineIcon(project.engine) : null;
    const engine = options.alwaysShowEngineTag ? `<div class="tag tag-label game-tag${info ? ` xp-engine-${info.key}` : ""}">${info ? `<svg class="engine-icon" viewBox="${info.viewBox}" aria-hidden="true">${info.body}</svg>` : ""}${escapeHtml(project.engine ?? "Game")}</div>` : "";
    const labelTags = [privateTag, languages, software, engine].join("");
    return `<article class="project-card" data-project-id="${id}" tabindex="0" aria-label="Open ${escapeHtml(project.title)}">
        <div class="xp-titlebar xp-focus-bar">${icon("folder", 16)}<span class="xp-title">${escapeHtml(project.title)}</span><div class="xp-window-controls"><button class="xp-focus-min" type="button" aria-label="Minimize"><span class="xp-glyph-min"></span></button><button class="xp-focus-max" type="button" aria-label="Maximize"><span class="xp-glyph-max"></span></button><button class="xp-focus-close xp-close" type="button" aria-label="Close"><span class="xp-glyph-close"></span></button></div></div>
        <div class="project-body">
            <div class="project-badges">${linkTags}${labelTags}</div>
            <div class="project-media">${renderMedia(project, id)}</div>
            <div class="project-info"><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p></div>
        </div></article>`;
  }
  function initNameAnimation(heading, indicator) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = document.querySelector(".home #name-display h1");
    const names = [heading.textContent ?? "Ubeid Hussein", "Ultikynnys", "R60D"];
    const SCRAMBLE_STEP_MS = 40;
    const SCRAMBLE_FLICKER_MS = 10;
    const SCRAMBLE_RANGES = [
      [33, 126],
      [161, 328],
      [330, 353],
      [356, 383],
      [402, 402],
      [538, 539],
      [700, 700],
      [710, 711],
      [713, 715],
      [727, 733],
      [768, 769],
      [806, 806],
      [821, 821],
      [890, 890],
      [894, 894],
      [900, 906],
      [908, 908],
      [910, 929],
      [931, 974],
      [1024, 1119],
      [1122, 1123],
      [1130, 1131],
      [1138, 1141],
      [1168, 1181],
      [1184, 1189],
      [1194, 1201],
      [1206, 1211],
      [1216, 1218],
      [1227, 1228],
      [1231, 1241],
      [1244, 1247],
      [1250, 1257],
      [1262, 1273],
      [1306, 1309],
      [1316, 1317],
      [8211, 8213],
      [8216, 8218],
      [8220, 8222],
      [8224, 8226],
      [8230, 8230],
      [8240, 8240],
      [8249, 8250],
      [8260, 8260],
      [8308, 8308],
      [8364, 8364],
      [8366, 8367],
      [8372, 8372],
      [8376, 8376],
      [8381, 8381],
      [8470, 8470],
      [8482, 8482],
      [8592, 8595],
      [8706, 8706],
      [8710, 8710],
      [8719, 8719],
      [8721, 8721],
      [8725, 8725],
      [8730, 8730],
      [8734, 8734],
      [8747, 8747],
      [8776, 8776],
      [8800, 8800],
      [8804, 8805],
      [9650, 9650],
      [9654, 9654],
      [9660, 9660],
      [9664, 9664],
      [9674, 9674],
      [9733, 9734],
      [9824, 9824],
      [9827, 9827],
      [9829, 9830],
      [9834, 9834],
      [61696, 61697],
      [63743, 63743],
      [64257, 64258]
    ];
    const SCRAMBLE_CHARS = SCRAMBLE_RANGES.flatMap(([start, end]) => {
      const chars = [];
      for (let code = start; code <= end; code++) chars.push(String.fromCharCode(code));
      return chars;
    });
    let deck = [];
    let draw = 0;
    const nextScrambleChar = () => {
      if (draw >= deck.length) {
        deck = [...SCRAMBLE_CHARS];
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const swap = deck[i];
          deck[i] = deck[j];
          deck[j] = swap;
        }
        draw = 0;
      }
      return deck[draw++];
    };
    let index = 0;
    window.setInterval(() => {
      index = (index + 1) % names.length;
      const target = names[index];
      if (hero) {
        hero.classList.toggle("is-alias", index !== 0);
        hero.setAttribute("aria-label", target);
      }
      const started = performance.now();
      const timer = window.setInterval(() => {
        const position = Math.min(target.length, Math.floor((performance.now() - started) / SCRAMBLE_STEP_MS));
        const glyphs = Array.from(
          target,
          (char, i) => i < position || char === " " ? escapeHtml(char) : `<span class="name-scramble">${escapeHtml(nextScrambleChar())}</span>`
        );
        heading.innerHTML = glyphs.join("");
        if (hero) hero.innerHTML = glyphs.map((glyph) => glyph === " " ? "<br>" : glyph).join("");
        if (position >= target.length) clearInterval(timer);
      }, SCRAMBLE_FLICKER_MS);
      indicator.textContent = index === 0 ? "Full name" : "Alias";
    }, 8e3);
  }
  function setupProjectExpansion() {
    const container = document.getElementById("projects-container");
    if (!container) return;
    let scrollPosition = 0;
    let expanded = null;
    const close = () => {
      if (expanded) {
        const maxButton = expanded.querySelector(".xp-focus-max");
        if (maxButton) setMaximizeGlyph(maxButton, false);
        expanded.classList.remove("expanded", "win-maximized");
        expanded.style.left = "";
        expanded.style.top = "";
        expanded.style.width = "";
        expanded.style.height = "";
      }
      const restoreScroll = Boolean(expanded);
      expanded = null;
      container.classList.remove("has-expanded");
      document.getElementById("overlay")?.classList.remove("active");
      document.body.classList.remove("body-no-scroll");
      if (restoreScroll) window.scrollTo(0, scrollPosition);
      limitBadgeRows();
      fitProjectHeadings();
    };
    const open = (event) => {
      const target = event.target;
      if (!(target instanceof Element) || target.closest("a, button, video, iframe") || document.body.classList.contains("yasuo-mode-active")) return;
      const card = target.closest(".project-card");
      if (!card || card === expanded) return;
      close();
      scrollPosition = window.scrollY;
      expanded = card;
      card.classList.add("expanded");
      container.classList.add("has-expanded");
      const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
      const w = clamp(vw - 96, 340, 1e3);
      const h = clamp(vh - 120, 240, 680);
      card.style.width = `${w}px`;
      card.style.height = `${h}px`;
      card.style.left = `${Math.max(0, Math.round((vw - w) / 2))}px`;
      card.style.top = `${Math.max(0, Math.round((vh - h) / 2))}px`;
      document.getElementById("overlay")?.classList.add("active");
      document.body.classList.add("body-no-scroll");
      limitBadgeRows();
      fitProjectHeadings();
    };
    container.addEventListener("click", open);
    container.addEventListener("keydown", (event) => {
      if (event.key === "Enter") open(event);
    });
    container.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element) || !expanded) return;
      if (target.closest(".xp-focus-close") || target.closest(".xp-focus-min")) {
        close();
        return;
      }
      if (target.closest(".xp-focus-max")) {
        const maximized = expanded.classList.toggle("win-maximized");
        const maxButton = target.closest(".xp-focus-max");
        if (maxButton) setMaximizeGlyph(maxButton, maximized);
      }
    });
    let drag = null;
    container.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || !expanded) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const bar = target.closest(".xp-focus-bar");
      if (!bar || !expanded.contains(bar) || target.closest(".xp-window-controls") || expanded.classList.contains("win-maximized")) return;
      const rect = expanded.getBoundingClientRect();
      drag = { id: event.pointerId, dx: event.clientX - rect.left, dy: event.clientY - rect.top };
      bar.setPointerCapture(event.pointerId);
      document.body.classList.add("xp-dragging");
    });
    container.addEventListener("pointermove", (event) => {
      if (!drag || !expanded || event.pointerId !== drag.id) return;
      const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
      expanded.style.left = `${clamp(event.clientX - drag.dx, 0, vw - expanded.offsetWidth)}px`;
      expanded.style.top = `${clamp(event.clientY - drag.dy, 0, vh - expanded.offsetHeight)}px`;
    });
    const endDrag = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      drag = null;
      document.body.classList.remove("xp-dragging");
    };
    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointercancel", endDrag);
    document.addEventListener("click", (event) => {
      if (expanded && event.target instanceof Element && !event.target.closest(".project-card.expanded")) close();
    });
    document.getElementById("overlay")?.addEventListener("click", close);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
  }
  function initCarousels() {
    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest("[data-carousel-step], [data-carousel-index]");
      const carousel = button?.closest(".carousel-container");
      if (!button || !carousel) return;
      event.stopPropagation();
      const images = [...carousel.querySelectorAll(".carousel-image")];
      if (!images.length) return;
      const current = images.findIndex((image) => image.classList.contains("active"));
      const index = button.dataset.carouselIndex !== void 0 ? Number(button.dataset.carouselIndex) : (current + Number(button.dataset.carouselStep) + images.length) % images.length;
      images.forEach((image, i) => image.classList.toggle("active", i === index));
      carousel.querySelectorAll(".carousel-dot").forEach((dot, i) => dot.classList.toggle("active", i === index));
    });
  }
  function limitBadgeRows() {
    const rows = [...document.querySelectorAll(".project-badges")].map((bar) => [...bar.children]);
    for (const row of rows) for (const chip of row) chip.hidden = false;
    const tops = rows.map((row) => row.map((chip) => chip.offsetTop));
    rows.forEach((row, b) => {
      const lines = [...new Set(tops[b])].sort((a, c) => a - c);
      if (lines.length <= 3) return;
      row.forEach((chip, i) => {
        chip.hidden = tops[b][i] >= lines[3];
      });
    });
  }
  var HEADING_MAX_PX = 17;
  var HEADING_MIN_PX = 11;
  function fitProjectHeadings() {
    const headings = [...document.querySelectorAll(".project-info h3, .portfolio-info h3")];
    for (const heading of headings) heading.style.fontSize = `${HEADING_MAX_PX}px`;
    const widths = headings.map((heading) => ({ available: heading.clientWidth, needed: heading.scrollWidth }));
    headings.forEach((heading, i) => {
      const { available, needed } = widths[i];
      const fitted = needed > available ? Math.max(HEADING_MIN_PX, Math.floor(HEADING_MAX_PX * available / needed * 2) / 2) : HEADING_MAX_PX;
      heading.style.fontSize = `${fitted}px`;
    });
  }
  async function initPortfolio(file, options) {
    const container = element("projects-container");
    container.addEventListener("error", (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || !image.matches(".project-media > img")) return;
      const fallback = document.createElement("div");
      fallback.className = "media-placeholder";
      fallback.setAttribute("role", "img");
      fallback.setAttribute("aria-label", image.alt);
      image.replaceWith(fallback);
    }, true);
    try {
      const { projects } = parseMarkdown(await fetchText(file));
      projects.sort((a, b) => (a.priority ?? Infinity) - (b.priority ?? Infinity));
      container.innerHTML = projects.map((project, index) => {
        if (project.store?.includes("steamcommunity.com") && /TF2|Team Fortress/.test(project.title + project.description)) project.private = true;
        return createUnifiedProjectCard(project, index, options);
      }).join("");
    } catch (error) {
      container.textContent = `Failed to load projects: ${error instanceof Error ? error.message : String(error)}`;
    }
    limitBadgeRows();
    fitProjectHeadings();
    let gridWidth = container.clientWidth;
    let refineFrame = 0;
    new ResizeObserver(() => {
      if (container.clientWidth === gridWidth) return;
      gridWidth = container.clientWidth;
      cancelAnimationFrame(refineFrame);
      refineFrame = requestAnimationFrame(() => {
        limitBadgeRows();
        fitProjectHeadings();
      });
    }).observe(container);
    void document.fonts?.ready.then(() => {
      limitBadgeRows();
      fitProjectHeadings();
    });
    container.addEventListener("mouseover", (event) => {
      if (!(event.target instanceof Element)) return;
      const frame = event.target.closest(".project-card")?.querySelector("iframe[data-autoplay-url]");
      if (frame?.dataset.autoplayUrl) {
        frame.src = frame.dataset.autoplayUrl;
        delete frame.dataset.autoplayUrl;
      }
    });
  }
  var NYAN_EYES = [{ x: 0.7726, y: 0.569 }, { x: 0.9038, y: 0.569 }];
  function initSecretMode() {
    const heading = document.querySelector("#name-display h1");
    if (!heading) return;
    let clicks = 0;
    let timer = 0;
    let slices = 0;
    let finished = 0;
    const play = (file, scale = 1) => {
      const clip = new Audio(file);
      const level = window.xpVolume?.();
      if (typeof level === "number") clip.volume = Math.min(1, Math.max(0, level * scale));
      void clip.play().catch(() => void 0);
    };
    const indicator = document.createElement("img");
    indicator.id = "yasuo-mode-indicator";
    indicator.src = "images/yasuo.webp";
    indicator.alt = "Yasuo Mode Active";
    document.body.append(indicator);
    const setActive = (on) => {
      document.body.classList.toggle("yasuo-mode-active", on);
      indicator.classList.toggle("active", on);
    };
    let endTimer = 0;
    const deactivate = () => {
      if (!document.body.classList.contains("yasuo-mode-active")) return;
      window.clearTimeout(endTimer);
      setActive(false);
      document.querySelectorAll(".project-card, .portfolio-choice").forEach((card) => {
        card.style.visibility = "";
        card.style.pointerEvents = "";
      });
      play(`audio/YasuoFinished${finished++ % 2 === 0 ? "A" : "B"}.ogg`);
    };
    const slashAt = (centerX, centerY) => {
      const swordX = `${centerX - 150}px`, swordY = `${centerY - 150}px`;
      for (const trail of [{ cls: "yasuo-ghost-3", delay: ".036s" }, { cls: "yasuo-ghost-2", delay: ".024s" }, { cls: "yasuo-ghost", delay: ".012s" }, { cls: "", delay: "" }]) {
        const sword = document.createElement("img");
        sword.src = "images/YasouSword.png";
        sword.alt = "";
        sword.className = `yasuo-sword slash-left-to-right${trail.cls ? ` ${trail.cls}` : ""}`;
        sword.style.left = swordX;
        sword.style.top = swordY;
        if (trail.delay) sword.style.animationDelay = trail.delay;
        document.body.append(sword);
        sword.addEventListener("animationend", () => sword.remove(), { once: true });
      }
    };
    const flashAt = (centerX, centerY, length, angleDeg) => {
      const flash = document.createElement("div");
      flash.className = "flash-slice";
      flash.style.left = `${Math.round(centerX)}px`;
      flash.style.top = `${Math.round(centerY)}px`;
      flash.style.setProperty("--flash-len", `${Math.round(length)}px`);
      flash.style.transform = `translate(-50%, -50%) rotate(${angleDeg}deg)`;
      document.body.append(flash);
      flash.addEventListener("animationend", () => flash.remove(), { once: true });
    };
    const flashSpan = (width, height) => Math.hypot(width, height) * 1.35;
    const freezeFrame = (cat) => {
      const canvas = document.createElement("canvas");
      canvas.width = cat.naturalWidth;
      canvas.height = cat.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context) return null;
      context.drawImage(cat, 0, 0);
      return canvas;
    };
    const bloodMist = (box) => {
      const centerX = box.left + box.width / 2, centerY = box.top + box.height / 2;
      const puff = document.createElement("div");
      puff.className = "blood-puff";
      puff.style.left = `${centerX}px`;
      puff.style.top = `${centerY}px`;
      document.body.append(puff);
      puff.addEventListener("animationend", () => puff.remove(), { once: true });
      for (let i = 0; i < 18; i++) {
        const drop = document.createElement("div");
        drop.className = "blood-drop";
        const angle = Math.random() * Math.PI * 2, reach = box.width * (0.1 + Math.random() * 0.28);
        drop.style.left = `${centerX}px`;
        drop.style.top = `${centerY}px`;
        drop.style.width = `${2 + Math.random() * 5}px`;
        drop.style.height = drop.style.width;
        drop.style.animationDelay = `${Math.round(Math.random() * 60)}ms`;
        drop.style.setProperty("--bx", `${Math.cos(angle) * reach}px`);
        drop.style.setProperty("--by", `${Math.sin(angle) * reach + box.height * 0.35}px`);
        document.body.append(drop);
        drop.addEventListener("animationend", () => drop.remove(), { once: true });
      }
    };
    const sliceCat = (cat) => {
      const box = cat.getBoundingClientRect();
      slashAt(box.left + box.width / 2, box.top + box.height / 2);
      cat.style.animationPlayState = "paused";
      const frozen = freezeFrame(cat);
      window.setTimeout(() => {
        flashAt(box.left + box.width / 2, box.top + box.height / 2, flashSpan(box.width, box.height), Math.atan2(box.height, box.width) * (180 / Math.PI));
        bloodMist(box);
        for (const isTop of [true, false]) {
          const half = document.createElement("div");
          half.className = `cat-half ${isTop ? "cat-half-top" : "cat-half-bottom"}`;
          half.style.left = `${box.left}px`;
          half.style.top = `${box.top}px`;
          half.style.width = `${box.width}px`;
          half.style.height = `${box.height}px`;
          let frame;
          if (frozen) {
            const copy = document.createElement("canvas");
            copy.width = frozen.width;
            copy.height = frozen.height;
            copy.getContext("2d")?.drawImage(frozen, 0, 0);
            frame = copy;
          } else {
            frame = cat.cloneNode(true);
          }
          frame.className = "";
          frame.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;transform:none;margin:0;`;
          half.append(frame);
          for (const eye of NYAN_EYES) {
            if (eye.y < 0.5 !== isTop) continue;
            const cross = document.createElement("span");
            cross.className = "cat-eye-x";
            const size = box.width * 0.05;
            cross.style.width = `${size}px`;
            cross.style.height = `${size}px`;
            cross.style.left = `${eye.x * box.width - size / 2}px`;
            cross.style.top = `${eye.y * box.height - size / 2}px`;
            half.append(cross);
          }
          document.body.append(half);
          half.addEventListener("animationend", () => half.remove(), { once: true });
        }
        cat.remove();
      }, 150);
    };
    const attack = (card) => {
      if (card.style.visibility === "hidden") return;
      play(`audio/Yasuo_Original_BasicAttack_${Math.floor(Math.random() * 4)}.ogg`);
      const rect = card.getBoundingClientRect();
      slashAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
      card.style.visibility = "hidden";
      card.style.pointerEvents = "none";
      window.setTimeout(() => {
        play(`audio/metal${Math.floor(Math.random() * 5) + 1}.ogg`);
        const box = card.getBoundingClientRect();
        const host = document.querySelector(".xp-content") ?? document.body;
        const base = (host.closest(".xp-window") ?? document.body).getBoundingClientRect();
        const left = box.left - base.left, top = box.top - base.top;
        flashAt(box.left + box.width / 2, box.top + box.height / 2, flashSpan(box.width, box.height), Math.atan2(box.height, box.width) * (180 / Math.PI));
        for (const isTop of [true, false]) {
          const half = document.createElement("div");
          half.className = `card-half ${isTop ? "card-half-top" : "card-half-bottom"}`;
          half.style.width = `${box.width}px`;
          half.style.height = `${box.height}px`;
          half.style.left = `${left}px`;
          half.style.top = `${top}px`;
          const clone = card.cloneNode(true);
          clone.style.visibility = "visible";
          clone.style.margin = "0";
          clone.style.pointerEvents = "";
          clone.classList.remove("expanded", "win-maximized");
          clone.removeAttribute("data-project-id");
          clone.style.position = "absolute";
          clone.style.left = "0";
          clone.style.width = "100%";
          clone.style.height = "100%";
          clone.style.top = isTop ? "0" : `-${box.height / 2}px`;
          half.append(clone);
          host.append(half);
          half.addEventListener("animationend", () => half.remove(), { once: true });
        }
      }, 150);
      if (++slices === 7) endTimer = window.setTimeout(deactivate, 700);
    };
    heading.addEventListener("click", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        clicks = 0;
      }, 500);
      if (++clicks === 3) {
        clicks = 0;
        slices = 0;
        window.clearTimeout(endTimer);
        if (document.body.classList.contains("yasuo-mode-active")) deactivate();
        else setActive(true);
      }
    });
    document.addEventListener("click", (event) => {
      if (!document.body.classList.contains("yasuo-mode-active") || !(event.target instanceof Element)) return;
      const cat = event.target.closest(".nyan-cat");
      if (cat) {
        event.preventDefault();
        event.stopPropagation();
        sliceCat(cat);
        return;
      }
      const card = event.target.closest(".project-card, .portfolio-choice");
      if (!card) return;
      event.preventDefault();
      event.stopPropagation();
      attack(card);
    }, true);
  }
  async function loadLanguageColors() {
    try {
      const colors = parseSimpleToml(await fetchText("content/language_colors.toml"));
      const style = document.createElement("style");
      style.textContent = Object.entries(colors).filter(([code, cfg]) => /^[\w-]+$/.test(code) && /^#[\da-f]{3,8}$/i.test(cfg.bg) && /^#[\da-f]{3,8}$/i.test(cfg.fg)).map(([code, cfg]) => `.xp-content .project-badges .language-${code}{background:${cfg.bg};color:${cfg.fg};border-color:${cfg.bg}}`).join("\n");
      document.head.append(style);
    } catch (error) {
      console.warn("Language colors unavailable", error);
    }
  }

  // scripts/navigation.ts
  var sections = [
    ["index.html", "Ubeid Hussein"],
    ["programming-portfolio.html", "Programming"],
    ["3d-portfolio.html", "3D Design"],
    ["gamedev-portfolio.html", "Game Dev"],
    ["cv_template.html", "CV"]
  ];
  function mountNavigation() {
    const nav = document.createElement("nav");
    nav.className = "site-nav";
    nav.setAttribute("aria-label", "Portfolio");
    const page = location.pathname.split("/").pop() || "index.html";
    const cards = document.querySelector(".portfolio-choice-container");
    for (const [url, label] of sections) {
      if (cards?.querySelector(`a[href="${url}"]`)) continue;
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      if (url === "index.html") {
        link.setAttribute("aria-label", "Ubeid Hussein \u2014 Portfolio home");
        const name = document.createElement("span");
        const caption = document.createElement("small");
        name.textContent = label;
        caption.textContent = "Full name";
        link.replaceChildren(name, caption);
        initNameAnimation(name, caption);
      }
      if (url === "cv_template.html") link.className = "cv-link";
      if (page === url) link.setAttribute("aria-current", "page");
      nav.append(link);
    }
    document.body.prepend(nav);
    const contacts = document.createElement("nav");
    contacts.className = "contacts";
    contacts.setAttribute("aria-label", "Contact");
    document.querySelector("main")?.after(contacts);
    void fetchText("config/contacts.toml").then(parseContactsToml).then((config) => {
      for (const key of config.ribbon.order) {
        const social = config.social[key];
        if (!social) continue;
        const link = document.createElement("a");
        link.href = String(social.url);
        const icon2 = document.createElement("i");
        icon2.className = String(social.icon);
        icon2.setAttribute("aria-hidden", "true");
        link.append(icon2, String(social.label));
        contacts.append(link);
      }
    }).catch(console.warn);
  }

  // scripts/load-headers.ts
  function parsePageHeaders(markdown) {
    const result = {};
    const sections2 = markdown.split(/\n(?=## )/);
    for (const section of sections2) {
      const lines = section.split("\n");
      let currentKey = null;
      let firstLine = lines[0].trim();
      if (firstLine.startsWith("## ") && !firstLine.startsWith("### ")) {
        currentKey = firstLine.replace("## ", "").trim();
      } else if (firstLine.startsWith("### ")) {
        currentKey = firstLine.replace("### ", "").trim();
      }
      if (!currentKey) continue;
      const kv = {};
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("- ") && trimmed.includes(":")) {
          const colonIdx = trimmed.indexOf(":");
          const key = trimmed.substring(2, colonIdx).trim();
          const value = trimmed.substring(colonIdx + 1).trim();
          if (key && value) {
            kv[key] = value;
          }
        }
      }
      if (Object.keys(kv).length > 0) {
        if (firstLine.startsWith("### ") && result[currentKey]) {
          Object.assign(result[currentKey], kv);
        } else {
          result[currentKey] = kv;
        }
      }
    }
    return result;
  }
  function loadPageHeaders() {
    fetchText("content/page-headers.md").then((text) => {
      const allHeaders = parsePageHeaders(text);
      const pageKey = document.body.classList.contains("portfolio-programming") ? "programming" : document.body.classList.contains("portfolio-3d") ? "3d" : document.body.classList.contains("portfolio-gamedev") ? "gamedev" : "index";
      const headers = allHeaders[pageKey];
      if (!headers) return;
      Object.entries(headers).forEach(([key, value]) => {
        if (key === "page-title") {
          document.title = value;
          return;
        }
        const el = document.querySelector(`[data-header="${key}"]`);
        if (el) el.innerHTML = value;
      });
    }).catch((e) => console.warn("Failed to load page headers:", e));
  }

  // scripts/load-footer.ts
  async function loadFooter() {
    const container = document.getElementById("footer-container");
    if (!container) return;
    try {
      container.innerHTML = await fetchText("footer.html");
      const footer = container.querySelector("footer");
      const text = footer?.querySelector(".footer-text");
      const CATS_FOR_MS = 2e4;
      const EFFECT_DURATION_MS = 25120;
      const CAT_LIFE_MS = 3500;
      const SPAWN_EVERY_MS = 600;
      const TRIPLE_MS = 500;
      let active = false;
      let clicks = 0;
      let clickTimer = 0;
      let timers = [];
      const cats = /* @__PURE__ */ new Set();
      const spawnCat = () => {
        const image = document.createElement("img");
        image.src = "images/nyan.gif";
        image.alt = "";
        image.className = "nyan-cat";
        image.draggable = false;
        image.style.top = `${Math.random() * (window.innerHeight - 100)}px`;
        document.body.append(image);
        cats.add(image);
        timers.push(window.setTimeout(() => {
          image.remove();
          cats.delete(image);
        }, CAT_LIFE_MS));
      };
      const stop = () => {
        active = false;
        clicks = 0;
        window.clearTimeout(clickTimer);
        for (const id of timers) {
          window.clearTimeout(id);
          window.clearInterval(id);
        }
        timers = [];
        for (const image of cats) image.remove();
        cats.clear();
        text?.classList.remove("rainbow-text");
      };
      const start = () => {
        active = true;
        text?.classList.add("rainbow-text");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          spawnCat();
          const spawner = window.setInterval(spawnCat, SPAWN_EVERY_MS);
          timers.push(spawner, window.setTimeout(() => window.clearInterval(spawner), CATS_FOR_MS));
        }
        timers.push(window.setTimeout(stop, EFFECT_DURATION_MS));
      };
      const activate = () => {
        if (active) {
          stop();
          return;
        }
        window.clearTimeout(clickTimer);
        clickTimer = window.setTimeout(() => {
          clicks = 0;
        }, TRIPLE_MS);
        if (++clicks === 3) {
          clicks = 0;
          start();
        }
      };
      footer?.addEventListener("click", activate);
      footer?.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    } catch (error) {
      console.warn("Footer unavailable", error);
    }
  }

  // scripts/portfolio.ts
  document.addEventListener("DOMContentLoaded", () => {
    loadPageHeaders();
    void loadFooter();
    void loadLanguageColors();
    mountNavigation();
    initCarousels();
    initSecretMode();
    setupProjectExpansion();
    const pages = [
      { className: "portfolio-programming", file: "projects/programming-projects.md", options: { badgeOrder: ["private", "demo", "github"], multiBadge: true, showLanguageNotches: true } },
      { className: "portfolio-3d", file: "projects/3d-projects.md", options: { badgeOrder: ["private", "demo", "artstation"], showSoftwareNotches: true } },
      { className: "portfolio-gamedev", file: "projects/games.md", options: { badgeOrder: ["private", "demo", "github", "artstation"], alwaysShowEngineTag: true } }
    ];
    const page = pages.find((page2) => document.body.classList.contains(page2.className));
    if (page) void initPortfolio(page.file, page.options);
  });
})();
//# sourceMappingURL=portfolio.js.map
