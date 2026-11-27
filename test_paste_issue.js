const markdownFromChatGPT = `8.1 Digital Security
* Use strong and secure passwords.
* Do not share login credentials with unauthorized persons.
* Store company documents only in approved locations.
* Avoid accessing confidential data through unsecured networks.
* Follow approved data backup and storage procedures.

8.2 Physical Security
* Keep printed documents in secure locations.
* Prevent unauthorized individuals from viewing confidential materials.
* Return company-issued documents and storage devices when requested.
* Dispose of confidential documents securely when authorized.

9. RESTRICTIONS ON DISCLOSURE
The Receiving Party shall not, without prior written authorization:
* Share confidential information with external individuals or organizations.
* Publish internal company information on social media.
* Upload confidential documents to unauthorized websites or applications.
* Discuss sensitive business matters with unauthorized persons.
* Use Company information to compete unfairly with the Company.`;

function formatInlineMarkdown(str) {
  if (!str) return "";
  let cleaned = str
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/(^|[^\*])\*([^*\n]+)\*\*(?!\*)/g, "$1<strong>$2</strong>")
    .replace(/(^|[^\*])\*\*([^*\n]+)\*(?!\*)/g, "$1<strong>$2</strong>")
    .replace(/(^|[^\*])\*([^*\n\s][^*\n]*?[^*\n\s])\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/(^|[^_])_([^_ \n][^_ \n]*?[^_ \n])_(?!_)/g, "$1<em>$2</em>")
    .replace(/^\*+\s*/, "")
    .replace(/\s*\*+$/, "");
  cleaned = cleaned.replace(/\s*\*+\s*/g, " ");
  return cleaned.trim();
}

function unSquashInlineHeadingsAndClauses(text) {
  let cleaned = text;
  cleaned = cleaned.replace(
    /([a-zA-Z0-9.:;,\)])\s*(\b\d+[\.\)]\s*(?:[A-Z0-9\s,&\/\-\(\)]+)?(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL|NO EMPLOYMENT)[A-Z0-9\s,&\/\-\(\)]*)/g,
    "$1\n\n$2"
  );
  cleaned = cleaned.replace(
    /(\b\d+[\.\)]\s+[A-Z0-9\s,&\/\-\(\)]*?[A-Z]{3,})([A-Z][a-z])/g,
    "$1\n\n$2"
  );
  cleaned = cleaned.replace(
    /([a-z0-9\)])\.(?!\s|$|com|io|in|net|org)([A-Z])/g,
    (match, p1, p2, offset, str) => {
      const before = str.slice(Math.max(0, offset - 10), offset + 1);
      if (/(?:Pvt|Ltd|Inc|Corp|Co|e\.g|i\.e|No|Dr|Mr|Mrs|Ms)$/i.test(before)) {
        return match;
      }
      return `${p1}. ${p2}`;
    }
  );
  return cleaned;
}

function formatMarkdownToCleanHTML(raw) {
  let text = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  text = unSquashInlineHeadingsAndClauses(text);

  text = text.replace(
    /([a-zA-Z0-9.:;,\)])\s+(\d+[\.\)]\s+[A-Z0-9,&\/\-\(\)]+(?:\s+[A-Z0-9,&\/\-\(\)]+)*)(?=\s+[A-Z][a-z]|\s*$)/g,
    "$1\n\n$2\n\n"
  );
  text = text.replace(
    /(\d+[\.\)]\s+[A-Z0-9,&\/\-\(\)]+(?:\s+[A-Z0-9,&\/\-\(\)]+)*)\s+([A-Z][a-z])/g,
    "$1\n\n$2"
  );
  text = text.replace(/([a-zA-Z0-9.:;,\)])\s+(\d+[\.\)])\s+([A-Za-z])/g, "$1\n$2 $3");
  text = text.replace(/([^\n])\s+([•▪\-])\s+/gi, "$1\n$2 ");
  text = text.replace(/\s*[•▪]\s*/g, "\n• ");

  const rawLines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^[\*\#\_\-\s]+$/.test(l));

  const blocks = [];
  let currentList = [];
  let isCurrentOrdered = false;

  const flushList = () => {
    if (currentList.length > 0) {
      const tag = isCurrentOrdered ? "ol" : "ul";
      blocks.push(`<${tag}>${currentList.map((li) => `<li>${li}</li>`).join("")}</${tag}>`);
      currentList = [];
    }
  };

  const isSectionHeading = (line) => {
    const unasterisked = line.replace(/\*{1,2}/g, "").trim();
    if (/^\d+[\.\)]\s+[A-Z0-9\s,&\/\-\(\)]{3,}$/.test(unasterisked) && unasterisked.length < 80) return true;
    if (
      /^\d+[\.\)]\s+(?:OBLIGATIONS|DATA SECURITY|NON-DISCLOSURE|RETURN|EXCEPTIONS|BREACH|PURPOSE|CONFIDENTIALITY|GOVERNING|TERM|DEFINITIONS|WARRANTIES|INDEMNIFICATION|TERMINATION|POSITION|COMMUNICATION|PERFORMANCE|INTELLECTUAL PROPERTY|SCOPE|COMPENSATION|GENERAL)\b/i.test(
        unasterisked
      )
    ) {
      return true;
    }
    return false;
  };

  for (const line of rawLines) {
    const isBulletItem = /^[•▪\-]\s+/.test(line) || /^\*(?!\*)\s+/.test(line);
    if (isBulletItem) {
      const cleanLine = line.replace(/^[•▪\-]\s+/, "").replace(/^\*\s+/, "").trim();
      if (cleanLine) {
        if (currentList.length > 0 && isCurrentOrdered) flushList();
        isCurrentOrdered = false;
        currentList.push(formatInlineMarkdown(cleanLine));
      }
      continue;
    }

    if (isSectionHeading(line)) {
      flushList();
      const unasterisked = line.replace(/\*{1,2}/g, "").trim();
      blocks.push(`<p><strong>${unasterisked}</strong></p>`);
      continue;
    }

    flushList();
    blocks.push(`<p>${formatInlineMarkdown(line)}</p>`);
  }

  flushList();
  return blocks.join("");
}

console.log(formatMarkdownToCleanHTML(markdownFromChatGPT));
