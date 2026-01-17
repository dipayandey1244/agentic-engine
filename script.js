// ============================================
// GET IMPORTANT ELEMENTS FROM THE PAGE (HTML)
// ============================================

// Find the <div> that shows all the messages.
const chatWindow = document.getElementById("chat-window");

// Find the <form> that wraps the input and the button.
const chatForm = document.getElementById("chat-form");

// Find the <input> where the user types their message.
const userInput = document.getElementById("user-input");

// ============================================
// FUNCTION TO ADD A MESSAGE BUBBLE TO THE CHAT WINDOW
// ============================================

/**
 * addMessage creates a new message bubble (a <div>) and adds it to the chat.
 * - text: the text of the message
 * - sender: "user" or "bot" (affects style/color)
 */
function addMessage(text, sender = "bot") {
    // Create a new <div> element for the message.
    const messageEl = document.createElement("div");

    // Add the base message class.
    messageEl.classList.add("message");

    // Add either "user" or "bot" class so CSS can style it differently.
    messageEl.classList.add(sender);

    // Set the text inside the message bubble.
    messageEl.textContent = text;

    // Put this new message at the end of the chat window.
    chatWindow.appendChild(messageEl);

    // Scroll to the bottom, so the latest message is visible.
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

// ============================================
// SIMPLE BOT "BRAIN" (RULE-BASED RESPONSES)
// ============================================

/**
 * getBotResponse takes the user's text and chooses a reply.
 * For now we use simple rules with "if" statements.
 */
function getBotResponse(userText) {
    // Convert user text to lower case so that "Hi" and "hi" are treated the same.
    const text = userText.toLowerCase().trim();

    // Check if the message contains certain words and respond accordingly.
    if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
        return "Hello! How can I help you today?";
    } else if (text.includes("name")) {
        return "I'm a simple JavaScript chatbot! What's your name?";
    } else if (text.includes("help")) {
        return "Sure! I can help you. Ask me about HTML, CSS, or JavaScript basics, or just chat with me!";
    } else if (text.includes("html")) {
        return "HTML is the structure of a web page. It defines the content and layout using tags like <div>, <p>, <h1>, etc.";
    } else if (text.includes("css")) {
        return "CSS is used for styling web pages. It controls colors, fonts, spacing, and layout. It makes HTML look beautiful!";
    } else if (text.includes("javascript") || text.includes("js")) {
        return "JavaScript adds interactivity to web pages. It can respond to clicks, update content, and make websites dynamic!";
    } else if (text.includes("bye") || text.includes("goodbye")) {
        return "Goodbye! Have a great day! 👋";
    } else if (text.includes("thanks") || text.includes("thank you")) {
        return "You're welcome! Happy to help! 😊";
    } else if (text.includes("how are you")) {
        return "I'm doing great! I'm here to help you learn about web development. How are you doing?";
    } else if (text.length === 0) {
        return "Please type something!";
    } else {
        // Fallback response if the bot doesn't understand the message.
        return "I'm not sure how to respond to that yet, but I'm learning! Try asking about HTML, CSS, or JavaScript, or just say hi!";
    }
}

// ============================================
// HANDLE WHEN THE USER SUBMITS THE FORM (PRESSES ENTER OR CLICKS SEND)
// ============================================

/**
 * This 'submit' event runs when the form is submitted.
 * We prevent the page from reloading and instead handle the message ourselves.
 */
chatForm.addEventListener("submit", function (event) {
    // Stop the form's default behavior (page reload).
    event.preventDefault();

    // Get what the user typed, and remove spaces at the start/end.
    const text = userInput.value.trim();

    // If the input is empty (user pressed enter without typing), do nothing.
    if (text === "") return;

    // 1) Show the user's message in the chat (blue bubble).
    addMessage(text, "user");

    // 2) Clear the input box for the next message.
    userInput.value = "";

    // 3) Get the bot's response based on what the user said.
    const response = getBotResponse(text);

    // 4) Add a small delay (500 ms) so it feels more natural.
    setTimeout(() => {
        // Show the bot's message in the chat (dark bubble).
        addMessage(response, "bot");
    }, 500);
});

// ============================================
// INITIAL GREETING WHEN THE PAGE LOADS
// ============================================

// When the page loads, show an initial bot message.
addMessage("Hi, I'm your chatbot! Say hi to begin. 👋", "bot");

