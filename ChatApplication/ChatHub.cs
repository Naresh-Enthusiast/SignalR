
using ChatApplication;
using Microsoft.AspNetCore.SignalR;

namespace ChatApplicationYT.Hub
{
    public class ChatHub : Microsoft.AspNetCore.SignalR.Hub
    {
        private readonly IDictionary<string, UserRoomConnection> _connection;

        public ChatHub(IDictionary<string, UserRoomConnection> connection)
        {
            _connection = connection;
        }

        public async Task JoinRoom(UserRoomConnection userconnection)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, userconnection.room!);
            _connection[Context.ConnectionId] = userconnection;

            await Clients.Group(userconnection.room!)
                .SendAsync("ReceiveMessage", "Lets program Bot", $"{userconnection.user} has joined the room {userconnection.room}");
            await SendConnectedUser(userconnection.room!);
        }

        public override Task OnDisconnectedAsync(Exception? exception)
        {
            if (!_connection.TryGetValue(Context.ConnectionId, out UserRoomConnection? userRoomConnection))
            {
                return base.OnDisconnectedAsync(exception);
            }
            Clients.Group(userRoomConnection.room!)
                .SendAsync("ReceiveMessage", "Lets program Bot", $"{userRoomConnection.user} has left the room {userRoomConnection.room}");
            SendConnectedUser(userRoomConnection.room!);
            return base.OnDisconnectedAsync(exception);
        }

        public async Task SendMessage(string message)
        {
            if (_connection.TryGetValue(Context.ConnectionId, out UserRoomConnection userRoomConnection))
            {
                await Clients.Group(userRoomConnection.room!)
                    .SendAsync("ReceiveMessage", userRoomConnection.user, message, DateTime.Now);
            }
        }

        public Task SendConnectedUser(string room)
        {
            var users = _connection.Values
                .Where(u => u.room == room)
                .Select(c => c.user);
            return Clients.Group(room)
              .SendAsync("ConnectedUser", users);
        }
    }
}
