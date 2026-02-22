// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract UserRegistry {

    struct User {
        string emailHash;   // email hashé SHA256 côté frontend
        string hederaID;    // ex: "0.0.12345"
        uint256 weight;
        uint256 height;
        string goal;        // lose_weight, maintain, gain
        bool exists;
    }

    mapping(address => User) public users;

    event UserRegistered(
        address indexed wallet,
        string emailHash,
        string hederaID
    );

    function registerUser(
        string memory emailHash,
        string memory hederaID,
        uint256 weight,
        uint256 height,
        string memory goal
    ) public {

        require(!users[msg.sender].exists, "User already registered");

        users[msg.sender] = User(
            emailHash,
            hederaID,
            weight,
            height,
            goal,
            true
        );

        emit UserRegistered(msg.sender, emailHash, hederaID);
    }

    function getUser(address wallet)
        public
        view
        returns (User memory)
    {
        require(users[wallet].exists, "User not found");
        return users[wallet];
    }
}