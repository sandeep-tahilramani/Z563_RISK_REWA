/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/otc/chobani/ZOTC_563_RISK_REWARD/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});