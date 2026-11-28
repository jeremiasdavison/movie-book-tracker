function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeCover(item) {
  const placeholder = makeElement("div", "cover-placeholder", item.title);
  if (!item.cover) {
    return placeholder;
  }
  const image = makeElement("img", "cover");
  image.src = item.cover;
  image.alt = `Cover of ${item.title}`;
  image.loading = "lazy";
  image.addEventListener("error", () => image.replaceWith(placeholder));
  return image;
}

export function renderCard(item) {
  const card = makeElement("article", "card");
  card.append(makeCover(item));

  const body = makeElement("div", "card-body");
  body.append(makeElement("h3", "card-title", item.title));
  const sub = [item.creator, item.year].filter(Boolean).join(" · ");
  body.append(makeElement("p", "card-sub", sub));

  card.append(body);
  return card;
}
