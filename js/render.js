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

function statusTag(item) {
  if (item.notRecommended) return makeElement("span", "tag tag-bad", "Not recommended");
  if (item.status === "finished") return makeElement("span", "tag tag-finished", "Finished");
  if (item.status === "in-progress") {
    const label = item.type === "book" ? "Reading" : "Watching";
    return makeElement("span", "tag tag-in-progress", label);
  }
  return makeElement("span", "tag", "Waitlist");
}

export function renderSearchCard(item, alreadySaved, onAdd, onDetails, index = 0) {
  const card = makeElement("article", "card");
  card.style.setProperty("--i", index);
  card.append(makeCover(item));

  const body = makeElement("div", "card-body");
  body.append(makeElement("h3", "card-title", item.title));
  const sub = [item.creator, item.year].filter(Boolean).join(" · ");
  body.append(makeElement("p", "card-sub", sub));

  const actions = makeElement("div", "card-actions");
  if (item.type === "movie") {
    const detailsBtn = makeElement("button", "btn", "Details");
    detailsBtn.addEventListener("click", () => onDetails(item));
    actions.append(detailsBtn);
  }
  const addBtn = makeElement("button", "btn btn-primary", alreadySaved ? "Saved" : "Add to my list");
  addBtn.disabled = alreadySaved;
  addBtn.addEventListener("click", () => onAdd(item));
  actions.append(addBtn);

  body.append(actions);
  card.append(body);
  return card;
}

export function renderLibraryCard(item, onOpen, index = 0) {
  const card = makeElement("article", "card");
  card.style.setProperty("--i", index);
  card.append(makeCover(item));

  const body = makeElement("div", "card-body");
  body.append(makeElement("h3", "card-title", item.title));
  const sub = [item.creator, item.year].filter(Boolean).join(" · ");
  body.append(makeElement("p", "card-sub", sub));

  const tags = makeElement("div");
  tags.append(statusTag(item));
  if (item.liked) {
    tags.append(" ", makeElement("span", "tag", "♥ Favorite"));
  }
  body.append(tags);

  const actions = makeElement("div", "card-actions");
  const openBtn = makeElement("button", "btn", "Open");
  openBtn.setAttribute("aria-label", `Open ${item.title}`);
  openBtn.addEventListener("click", () => onOpen(item));
  actions.append(openBtn);
  body.append(actions);

  card.append(body);
  return card;
}

export function renderDetails(item, extra, handlers) {
  const wrapper = makeElement("div");

  const top = makeElement("div", "modal-top");
  top.append(makeCover(item));

  const info = makeElement("div");
  const title = makeElement("h2", "", item.title);
  title.id = "modal-title";
  info.append(title);
  const details = { ...item, ...extra };
  info.append(makeElement("p", "card-sub", [details.creator, item.year].filter(Boolean).join(" · ")));
  if (details.runtime) info.append(makeElement("p", "", `Runtime: ${details.runtime}`));
  if (details.genre) info.append(makeElement("p", "", `Genre: ${details.genre}`));
  if (details.pages) info.append(makeElement("p", "", `Pages: ${details.pages}`));
  if (details.rating) info.append(makeElement("p", "", `Rating: ${details.rating}`));
  if (details.plot) info.append(makeElement("p", "", details.plot));
  if (extra && extra.error) info.append(makeElement("p", "message", extra.error));
  top.append(info);
  wrapper.append(top);

  if (!handlers.isSaved) {
    const addBtn = makeElement("button", "btn btn-primary", "Add to my list");
    addBtn.addEventListener("click", handlers.onAdd);
    const actions = makeElement("div", "modal-actions");
    actions.append(addBtn);
    wrapper.append(actions);
  } else {
    const actions = makeElement("div", "modal-actions");
    const verb = item.type === "book" ? "Reading" : "Watching";

    const likeBtn = makeElement("button", "btn" + (item.liked ? " active" : ""), item.liked ? "♥ Liked" : "♡ Like");
    likeBtn.addEventListener("click", () => handlers.onChange({ liked: !item.liked }));

    const progressBtn = makeElement("button", "btn" + (item.status === "in-progress" ? " active" : ""), verb);
    progressBtn.addEventListener("click", () =>
      handlers.onChange({ status: item.status === "in-progress" ? "waitlist" : "in-progress" }));

    const finishedBtn = makeElement("button", "btn" + (item.status === "finished" ? " active" : ""), "Finished");
    finishedBtn.addEventListener("click", () =>
      handlers.onChange({ status: item.status === "finished" ? "waitlist" : "finished" }));

    const badBtn = makeElement("button", "btn btn-danger" + (item.notRecommended ? " active" : ""), "Not recommended");
    badBtn.addEventListener("click", () => handlers.onChange({ notRecommended: !item.notRecommended }));

    [likeBtn, progressBtn, finishedBtn, badBtn].forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.classList.contains("active"));
      actions.append(btn);
    });
    wrapper.append(actions);

    const label = makeElement("label", "", "My notes, review or favorite quote");
    label.htmlFor = "comment-box";
    const textarea = makeElement("textarea");
    textarea.id = "comment-box";
    textarea.value = item.comment || "";
    wrapper.append(label, textarea);

    const saveBtn = makeElement("button", "btn btn-primary", "Save note");
    const shareBtn = makeElement("button", "btn", "Share");
    shareBtn.addEventListener("click", handlers.onShare);
    saveBtn.addEventListener("click", () => handlers.onSaveComment(textarea.value.trim()));
    const removeBtn = makeElement("button", "btn", "Remove from library");
    removeBtn.addEventListener("click", handlers.onRemove);
    const footer = makeElement("div", "modal-footer");
    footer.append(saveBtn, shareBtn, removeBtn);
    wrapper.append(footer);
  }

  const feedback = makeElement("p", "message");
  feedback.id = "modal-feedback";
  feedback.setAttribute("role", "status");
  wrapper.append(feedback);

  const closeBtn = makeElement("button", "btn", "Close");
  closeBtn.addEventListener("click", handlers.onClose);
  wrapper.append(closeBtn);

  return wrapper;
}
