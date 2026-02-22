// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract Friends {

    struct Friendship {
        bool exists;
        bool accepted;
    }

    // mapping: user → friend → status
    mapping(address => mapping(address => Friendship)) public friends;

    event FriendRequest(address indexed from, address indexed to);
    event FriendAccepted(address indexed from, address indexed to);

    function sendRequest(address to) public {
        require(to != msg.sender, "You cannot add yourself");
        require(!friends[msg.sender][to].exists, "Already sent");

        friends[msg.sender][to] = Friendship(true, false);

        emit FriendRequest(msg.sender, to);
    }

    function acceptRequest(address from) public {
        require(friends[from][msg.sender].exists, "No request from this user");
        require(!friends[from][msg.sender].accepted, "Already accepted");

        friends[from][msg.sender].accepted = true;
        friends[msg.sender][from] = Friendship(true, true);

        emit FriendAccepted(from, msg.sender);
    }

    function isFriend(address a, address b) public view returns(bool) {
        return friends[a][b].accepted && friends[b][a].accepted;
    }
}