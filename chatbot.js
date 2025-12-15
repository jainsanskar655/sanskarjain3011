// Chatbot functionality using Gemini API (NEW SDK)

class Chatbot {
  constructor() {
    // No API key is kept in the client. The frontend will call the local server
    // which reads the GEMINI_API_KEY from the environment and talks to Gemini.
    this.isOpen = false;

    this.context = `
You are a helpful AI assistant for Sanskar Jain's portfolio website.

You have detailed knowledge about Sanskar and can answer questions about his professional background, experience, skills, and work.

Key information about Sanskar:
- Product Specialist & Enterprise Pre-Sales at Anakage
- Specializes in Digital Adoption, DEM (Digital Experience Management), ITSM (IT Service Management), ITAM (IT Asset Management)
- Conducts 200+ enterprise demos and has advanced 50+ Proof of Value (POV) projects
- Works with CIOs and IT leadership to design demos, POVs, and solution journeys
- Focuses on reducing manual friction, accelerating onboarding, and unlocking value from digital workplace platforms
- Handles pre-sales technical consulting, product demonstrations, technical sales, and business case preparation
- Contributes to product evolution through customer feedback and market research
- Based in Bengaluru, India
- Passionate about bridging product capabilities with business outcomes

Answer professionally, clearly, and confidently.
`;

    this.init();
  }

  init() {
    // client-only setup
    this.createChatbotUI();
    this.attachEventListeners();
  }

  createChatbotUI() {
    const chatbotHTML = `
      <div id="chatbot-container">
        <div id="chatbot-toggle">
          💬
        </div>

        <div id="chatbot-modal">
          <div id="chatbot-header">
            <h3>Ask about Sanskar</h3>
            <span id="chatbot-close">&times;</span>
          </div>

          <div id="chatbot-messages"></div>

          <div id="chatbot-input-container">
            <input type="text" id="chatbot-input" placeholder="Ask me anything..." />
            <button id="chatbot-send">Send</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", chatbotHTML);
  }

  attachEventListeners() {
    document
      .getElementById("chatbot-toggle")
      .addEventListener("click", () => this.toggleChat());

    document
      .getElementById("chatbot-close")
      .addEventListener("click", () => this.closeChat());

    document
      .getElementById("chatbot-send")
      .addEventListener("click", () => this.sendMessage());

    document
      .getElementById("chatbot-input")
      .addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.sendMessage();
      });
  }

  toggleChat() {
    const modal = document.getElementById("chatbot-modal");
    this.isOpen = !this.isOpen;
    modal.style.display = this.isOpen ? "flex" : "none";

    if (
      this.isOpen &&
      document.getElementById("chatbot-messages").children.length === 0
    ) {
      this.addMessage(
        "bot",
        "Hi! I’m here to help you learn more about Sanskar Jain. What would you like to know?"
      );
    }
  }

  closeChat() {
    this.isOpen = false;
    document.getElementById("chatbot-modal").style.display = "none";
  }

  async sendMessage() {
    const input = document.getElementById("chatbot-input");
    const message = input.value.trim();
    if (!message) return;

    this.addMessage("user", message);
    input.value = "";

    this.showTyping();

    try {
      const reply = await this.callServerAPI(message);
      this.hideTyping();
      this.addMessage("bot", reply);
    } catch (error) {
      this.hideTyping();
      this.addMessage(
        "bot",
        "Sorry, I’m having trouble responding right now."
      );
      console.error(error);
    }
  }


  // Call the local server proxy which holds the GEMINI_API_KEY in env
  async callServerAPI(message) {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, context: this.context }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Server error");
    }

    const data = await res.json();
    return data.text;
  }

  addMessage(sender, text) {
    const messages = document.getElementById("chatbot-messages");
    const div = document.createElement("div");
    div.className = `chatbot-message ${sender}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  showTyping() {
    const messages = document.getElementById("chatbot-messages");
    const div = document.createElement("div");
    div.className = "chatbot-message bot typing";
    div.textContent = "Typing...";
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  hideTyping() {
    const typing = document.querySelector(".typing");
    if (typing) typing.remove();
  }
}

// Init on DOM load
document.addEventListener("DOMContentLoaded", () => {
  new Chatbot();
});
