// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

contract PartnerManager {

    address public admin;

    struct Partner {
        string name;
        string ipfsLogo;
        bool approved;
    }

    mapping(address => Partner) public partners;

    event PartnerAdded(address partner, string name);
    event PartnerApproved(address partner);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not admin");
        _;
    }

    function addPartner(
        address partner,
        string memory name,
        string memory ipfsLogo
    ) public onlyAdmin {
        partners[partner] = Partner(name, ipfsLogo, false);
        emit PartnerAdded(partner, name);
    }

    function approvePartner(address partner) public onlyAdmin {
        require(bytes(partners[partner].name).length > 0, "Not found");
        partners[partner].approved = true;
        emit PartnerApproved(partner);
    }

    function isApproved(address partner) public view returns(bool) {
        return partners[partner].approved;
    }
}