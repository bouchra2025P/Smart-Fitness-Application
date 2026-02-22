// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract Chat {

    struct ChatSession {
        string topicId;   // ID du topic HCS
        bool exists;
    }

    mapping(address => mapping(address => ChatSession)) public chats;

    event ChatStarted(address indexed user1, address indexed user2, string topicId);

    function startChat(address withUser, string memory topicId) public {
        require(!chats[msg.sender][withUser].exists, "Chat already exists");

        chats[msg.sender][withUser] = ChatSession(topicId, true);
        chats[withUser][msg.sender] = ChatSession(topicId, true);

        emit ChatStarted(msg.sender, withUser, topicId);
    }

    function getChatTopic(address user, address other) public view returns(string memory) {
        require(chats[user][other].exists, "Chat not found");
        return chats[user][other].topicId;
    }

    event MessageSent(address indexed sender, string topic, string content);

    function sendMessage(string memory topic, string memory content) public {
        emit MessageSent(msg.sender, topic, content);
    }
}