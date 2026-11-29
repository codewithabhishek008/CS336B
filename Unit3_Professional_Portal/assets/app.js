function toggleTheme(){document.body.classList.toggle("dark");localStorage.setItem("theme",document.body.classList.contains("dark"))}window.onload=function(){if(localStorage.getItem("theme")=="true")document.body.classList.add("dark");document.querySelectorAll(".complete").forEach(c=>{let k=c.dataset.key;c.checked=localStorage.getItem(k)==="1";c.onchange=()=>localStorage.setItem(k,c.checked?"1":"0")})};function copyCode(id){navigator.clipboard.writeText(document.getElementById(id).innerText)}function searchTopics(){let q=document.getElementById("search").value.toLowerCase();document.querySelectorAll(".topic-card").forEach(x=>x.style.display=x.innerText.toLowerCase().includes(q)?"block":"none")}

function setModuleEditorStatus(message, state) {
  const status = document.getElementById("module-editor-status");
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state || "info";
}

function validateModuleDescriptor() {
  const editor = document.getElementById("module-editor");
  if (!editor) return;

  const source = editor.value.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, "").trim();
  const declarationPattern = /^(open\s+)?module\s+([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\{/gm;
  const declarations = [...source.matchAll(declarationPattern)];
  if (declarations.length !== 1) {
    setModuleEditorStatus("Add exactly one module declaration, for example: module com.example.app { ... }", "error");
    return;
  }

  const declaration = declarations[0];
  if (source.slice(0, declaration.index).trim()) {
    setModuleEditorStatus("The module declaration must be the first statement in the descriptor.", "error");
    return;
  }
  const openModule = Boolean(declaration[1]);
  const openingBrace = declaration.index + declaration[0].lastIndexOf("{");
  let depth = 0;
  let closingBrace = -1;
  for (let index = openingBrace; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    if (source[index] === "}") {
      depth -= 1;
      if (depth < 0) {
        setModuleEditorStatus("There is a closing brace without a matching opening brace.", "error");
        return;
      }
      if (depth === 0) {
        closingBrace = index;
        break;
      }
    }
  }

  if (closingBrace < 0 || depth !== 0) {
    setModuleEditorStatus("The module declaration is missing its closing brace.", "error");
    return;
  }
  if (source.slice(closingBrace + 1).trim()) {
    setModuleEditorStatus("Remove extra text after the module's closing brace.", "error");
    return;
  }

  const identifier = "[A-Za-z_$][\\w$]*(?:\\.[A-Za-z_$][\\w$]*)*";
  const moduleList = `${identifier}(?:\\s*,\\s*${identifier})*`;
  const body = source.slice(openingBrace + 1, closingBrace);
  const directives = body.split(";").map(item => item.trim()).filter(Boolean);
  if (/;\s*;/.test(body)) {
    setModuleEditorStatus("Remove the empty directive between consecutive semicolons.", "error");
    return;
  }
  if (body.trim() && !body.trimEnd().endsWith(";")) {
    setModuleEditorStatus("Each module directive must end with a semicolon.", "error");
    return;
  }

  for (const directive of directives) {
    const valid = new RegExp(
      `^(?:requires\\s+(?:(?:static\\s+transitive|transitive\\s+static|static|transitive)\\s+)?${identifier}|` +
      `exports\\s+${identifier}(?:\\s+to\\s+${moduleList})?|` +
      `opens\\s+${identifier}(?:\\s+to\\s+${moduleList})?|` +
      `uses\\s+${identifier}|` +
      `provides\\s+${identifier}\\s+with\\s+${moduleList})$`
    );
    if (!valid.test(directive)) {
      setModuleEditorStatus(`Check this directive; it is incomplete or unsupported by the basic checker: "${directive};"`, "error");
      return;
    }
    if (openModule && directive.startsWith("opens ")) {
      setModuleEditorStatus("An open module already opens all its packages; remove individual opens directives.", "error");
      return;
    }
  }

  setModuleEditorStatus(`Descriptor structure looks good for module "${declaration[2]}" (${directives.length} directive${directives.length === 1 ? "" : "s"}). This is a basic check, not Java compilation.`, "success");
}

function resetModuleEditor() {
  const editor = document.getElementById("module-editor");
  if (!editor) return;
  editor.value = editor.defaultValue;
  setModuleEditorStatus("Editor reset to the example descriptor.", "info");
}

function copyModuleEditor() {
  const editor = document.getElementById("module-editor");
  if (!editor) return;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    editor.focus();
    editor.select();
    setModuleEditorStatus("Clipboard access is unavailable here. The descriptor is selected; copy it with your keyboard.", "error");
    return;
  }
  navigator.clipboard.writeText(editor.value)
    .then(() => setModuleEditorStatus("Descriptor copied to the clipboard.", "success"))
    .catch(() => setModuleEditorStatus("Could not access the clipboard. Select the descriptor and copy it with your keyboard.", "error"));
}

function downloadModuleEditor() {
  const editor = document.getElementById("module-editor");
  if (!editor) return;
  const file = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "module-info.java";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setModuleEditorStatus("Downloaded module-info.java.", "success");
}

function setDiamondEditorStatus(message, state) {
  const status = document.getElementById("diamond-editor-status");
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state || "info";
}

function checkDiamondSyntax() {
  const editor = document.getElementById("diamond-editor");
  if (!editor) return;

  const source = editor.value.replace(/\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, "");
  const diamondConstructor = /\bnew\s+[\w$.]+\s*<\s*>\s*\(/;
  if (!diamondConstructor.test(source)) {
    setDiamondEditorStatus("No generic constructor call using <> was found. Try a form such as new ArrayList<>();", "error");
    return;
  }

  const delimiters = [];
  const openingDelimiters = { "(": ")", "[": "]", "{": "}" };
  for (const character of source) {
    if (openingDelimiters[character]) {
      delimiters.push(openingDelimiters[character]);
    } else if (character === ")" || character === "]" || character === "}") {
      if (delimiters.pop() !== character) {
        setDiamondEditorStatus("There is a closing delimiter without its matching opener. This check is structural, not compilation.", "error");
        return;
      }
    }
  }
  if (delimiters.length) {
    setDiamondEditorStatus("A parenthesis, bracket, or brace is not closed. This check is structural, not compilation.", "error");
    return;
  }

  if (!/\bnew\s+[\w$.]+\s*<\s*>\s*\([^)]*\)/.test(source)) {
    setDiamondEditorStatus("The diamond constructor call appears incomplete. Add a closing parenthesis and constructor arguments if needed.", "error");
    return;
  }

  const anonymousDiamond = /\bnew\s+[\w$.]+\s*<\s*>\s*\([^)]*\)\s*\{/;
  const hasAnonymousDiamond = anonymousDiamond.test(source);
  const message = hasAnonymousDiamond
    ? "Found a diamond constructor and balanced braces. Anonymous-class diamond syntax requires Java 9+; this is not Java compilation."
    : "Found a diamond constructor and balanced braces. Type inference and Java compatibility still need to be verified by a compiler.";
  setDiamondEditorStatus(message, "success");
}

function resetDiamondEditor() {
  const editor = document.getElementById("diamond-editor");
  if (!editor) return;
  editor.value = editor.defaultValue;
  setDiamondEditorStatus("Editor reset to the example.", "info");
}

function copyDiamondEditor() {
  const editor = document.getElementById("diamond-editor");
  if (!editor) return;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    editor.focus();
    editor.select();
    setDiamondEditorStatus("Clipboard access is unavailable here. The code is selected; copy it with your keyboard.", "error");
    return;
  }
  navigator.clipboard.writeText(editor.value)
    .then(() => setDiamondEditorStatus("Code copied to the clipboard.", "success"))
    .catch(() => setDiamondEditorStatus("Could not access the clipboard. Select the code and copy it with your keyboard.", "error"));
}

function downloadDiamondEditor() {
  const editor = document.getElementById("diamond-editor");
  if (!editor) return;
  const file = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "DiamondPractice.java";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setDiamondEditorStatus("Downloaded DiamondPractice.java.", "success");
}