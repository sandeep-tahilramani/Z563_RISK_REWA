/*global QUnit*/

sap.ui.define([
	"com/otc/chobani/ZOTC_563_RISK_REWARD/controller/RiskReward.controller"
], function (Controller) {
	"use strict";

	QUnit.module("RiskReward Controller");

	QUnit.test("I should test the RiskReward controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});