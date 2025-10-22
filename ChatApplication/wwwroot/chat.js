let connection;
let roomName;
let userName;

document.getElementById('joinBtn').addEventListener('click', function () {
    userName = document.getElementById('username').value.trim();
    roomName = document.getElementById('room').value.trim();

    if (!userName || !roomName) {
        alert("Enter both name and room.");
        return;
    }

    // Disable join inputs
    document.getElementById('username').disabled = true;
    document.getElementById('room').disabled = true;
    document.getElementById('joinBtn').disabled = true;
    document.getElementById('messageInput').disabled = false;
    document.getElementById('sendBtn').disabled = false;

    // Connect to SignalR
    connection = new signalR.HubConnectionBuilder()
        .withUrl("/chathub")
        .withAutomaticReconnect()
        .build();

    // Receive messages
    connection.on("ReceiveMessage", (user, message, timestamp) => {
        const messagesDiv = document.getElementById('messages');
        const msg = document.createElement('div');
        msg.innerHTML = `<strong>${user}:</strong> ${message} ${timestamp ? `(${new Date(timestamp).toLocaleTimeString()})` : ''}`;
        messagesDiv.appendChild(msg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });

    // Receive connected users
    connection.on("ConnectedUser", (users) => {
        const userList = document.getElementById('userList');
        userList.innerHTML = '';
        users.forEach(u => {
            const li = document.createElement('li');
            li.textContent = u;
            userList.appendChild(li);
        });
    });

    // Start connection
    connection.start().then(() => {
        console.log("Connected to SignalR hub.");
        connection.invoke("JoinRoom", { user: userName, room: roomName });
    }).catch(err => console.error(err.toString()));
});

// Send message
document.getElementById('sendBtn').addEventListener('click', function () {
    const msgInput = document.getElementById('messageInput');
    const message = msgInput.value.trim();
    if (!message) return;

    connection.invoke("SendMessage", message)
        .catch(err => console.error(err.toString()));

    msgInput.value = '';
});
