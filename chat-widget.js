(function () {
  var CHAT_URL =
    (typeof window.KAIZEN_CHAT_API === "string" && window.KAIZEN_CHAT_API) || "/api/chat";

  var root = document.createElement("div");
  root.id = "kaizen-chat-root";
  root.setAttribute("aria-live", "polite");
  root.innerHTML =
    '<div class="kaizen-chat-panel" id="kaizen-chat-panel" role="dialog" aria-labelledby="kaizen-chat-title" aria-modal="false">' +
    '<div class="kaizen-chat-header">' +
    '<h2 id="kaizen-chat-title">Kaizen Media</h2>' +
    '<button type="button" class="kaizen-chat-close" aria-label="Close chat">&times;</button>' +
    "</div>" +
    '<div class="kaizen-chat-messages" id="kaizen-chat-messages"></div>' +
    '<form class="kaizen-chat-form" id="kaizen-chat-form">' +
    '<label for="kaizen-chat-input" class="visually-hidden">Message</label>' +
    '<textarea class="kaizen-chat-input" id="kaizen-chat-input" rows="1" placeholder="Ask about services or booking…" autocomplete="off"></textarea>' +
    '<button type="submit" class="kaizen-chat-send" id="kaizen-chat-send">Send</button>' +
    "</form>" +
    "</div>" +
    '<button type="button" class="kaizen-chat-toggle" id="kaizen-chat-toggle" aria-expanded="false" aria-controls="kaizen-chat-panel">' +
    "Chat" +
    "</button>";

  var style = document.createElement("style");
  style.textContent =
    "#kaizen-chat-root .visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}";
  document.head.appendChild(style);

  document.body.appendChild(root);

  var panel = root.querySelector(".kaizen-chat-panel");
  var toggle = root.querySelector("#kaizen-chat-toggle");
  var closeBtn = root.querySelector(".kaizen-chat-close");
  var messagesEl = root.querySelector("#kaizen-chat-messages");
  var form = root.querySelector("#kaizen-chat-form");
  var input = root.querySelector("#kaizen-chat-input");
  var sendBtn = root.querySelector("#kaizen-chat-send");

  var history = [];
  var loading = false;

  function addMessage(role, text, extraClass) {
    var div = document.createElement("div");
    div.className = "kaizen-chat-msg kaizen-chat-msg--" + role + (extraClass ? " " + extraClass : "");
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setOpen(open) {
    root.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      input.focus();
    }
  }

  function setLoading(on) {
    loading = on;
    sendBtn.disabled = on;
    input.disabled = on;
  }

  function welcome() {
    addMessage(
      "assistant",
      "Hi — ask about Kaizen Media services or tell me what you’d like to book. I can send your request to our team by text when you’re ready."
    );
  }

  toggle.addEventListener("click", function () {
    setOpen(!root.classList.contains("is-open"));
  });
  closeBtn.addEventListener("click", function () {
    setOpen(false);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (loading) return;
    var text = (input.value || "").trim();
    if (!text) return;

    addMessage("user", text);
    history.push({ role: "user", content: text });
    input.value = "";
    setLoading(true);

    fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) {
            throw new Error((data && data.error) || res.statusText || "Request failed");
          }
          return data;
        });
      })
      .then(function (data) {
        var reply = (data && data.reply) || "";
        if (reply) {
          addMessage("assistant", reply);
          history.push({ role: "assistant", content: reply });
        }
        if (data.bookingSubmitted) {
          addMessage("system", "Booking request sent to the media team by text.");
        }
      })
      .catch(function (err) {
        addMessage("error", err.message || "Something went wrong. Try again later.");
      })
      .finally(function () {
        setLoading(false);
      });
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.dispatchEvent(new Event("submit", { cancelable: true }));
    }
  });

  welcome();
})();
