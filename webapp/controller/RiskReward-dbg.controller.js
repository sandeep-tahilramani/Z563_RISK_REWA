sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/export/Spreadsheet",
	"sap/ui/export/library"
], function (Controller,JSONModel, Spreadsheet, exportLibrary) {
	"use strict";

	return Controller.extend("com.otc.chobani.ZOTC_563_RISK_REWARD.controller.RiskReward", {
		onInit: function () {
             	var oSmartFilterBar = this.getView().byId("smartFilterBar");
             	var sTable = this.getView().byId("table");
             	sTable.setEnableAutoBinding(false);
		},

		onUpdateFinished: function () {
			var oTable = this.getView().byId("mainTable");
			var oBinding = oTable.getBinding("items");
			var count = oBinding.getLength();
			var tabTitle = this.getView().byId("tabtitle");
			tabTitle.setText("Items(" + count + ")");
		},

		getFilterArray: function () {
			var aFilters = [];
			var oSmartFilterBar = this.getView().byId("smartFilterBar");
			var plant = oSmartFilterBar.getControlByKey("Werks");
			var material = oSmartFilterBar.getControlByKey("Matnr");
			var storLoc = oSmartFilterBar.getControlByKey("Lgort");
			var batch = oSmartFilterBar.getControlByKey("Charg");
			var shelflife = oSmartFilterBar.getControlByKey("Mhdrz");

			var plantTokens = plant.getTokens();
			var storLocTokens = storLoc.getTokens();
			var matTokens = material.getTokens();
			var batchTokens = batch.getTokens();
			$.each(plantTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Werks", "EQ", searchToken));
			});
			$.each(storLocTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Lgort", "EQ", searchToken));
			});
			$.each(matTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", searchToken));
			});
			$.each(batchTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Charg", "EQ", searchToken));
			});

			if (plant.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Werks", "EQ", plant.getValue()));
			}
			if (material.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Matnr", "EQ", material.getValue()));
			}
			if (storLoc.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Lgort", "EQ", storLoc.getValue()));
			}
			if (batch.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Charg", "EQ", batch.getValue()));
			}
			if (shelflife.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Mhdrz", "EQ", shelflife.getValue()));
			}

			return aFilters;
		},

		onFilter: function (oEvent) {
			var oSmartFilterBar = oEvent.getSource();
			var aFilters = this.getFilterArray();
			var oView = this.getView();
			var oTable = oView.byId("mainTable");
			//var oBinding = oTable.getBinding("items");
			this.oTemplate = oView.byId('colsList');
			oTable.bindItems({
				path: "/OutputSet",
				template: this.oTemplate,
				filters: aFilters
			});
		},
		
		// Excel Download
		getExcelData: function () {
			var oView = this.getView();
			var aFilters = this.getFilterArray();
			var masterModel = this.getOwnerComponent().getModel();
			var that = this;
			sap.ui.core.BusyIndicator.show();
			masterModel.read("/OutputSet", {
				method: "GET",
				filters: aFilters,
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					var jsonModel = new sap.ui.model.json.JSONModel();
					jsonModel.setData({
						excelSet: response.results
					});
					oView.setModel(jsonModel, "ExcelModel");
					var excelSet = jsonModel.oData.excelSet;
					that.onExport();
				},
				error: function (oError) {
					sap.ui.core.BusyIndicator.hide();
					if (oError.name) {
						sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
					} else {
						var obj = JSON.parse(oError.responseText);
						sap.m.MessageBox.show(obj.error.message.value, sap.m.MessageBox.Icon.ERROR);
					}
				}
			});

		},

		//Export to Excel
		createColumnConfig: function () {
			return [{
				label: 'Material',
				property: 'Material',
				width: '10'
			}, {
				label: 'Description',
				property: 'MatDesc',
				width: '25'
			}, {
				label: 'Plant',
				property: 'OldMaterial',
				width: '10'
			}, {
				label: 'Remaining Shelf Life',
				property: 'MatGroup',
			}, {
				label: 'Storage location',
				property: 'Mpn',
			}, {
				label: 'SLED/BBD',
				property: 'Plant',
				width: '5'
			}, {
				label: 'Batch',
				property: 'Stock',
				width: '7',
				type: "number",
				textAlign: "right"
			}, {
				label: 'Unrestricted Quantity',
				property: 'StockValue',
				width: '10',
				type: "number",
				scale: 2,
				textAlign: "right"
			}, {
				label: 'UOM',
				property: 'EquipYesNo',
				width: '3'
			}, {
				label: "Material Group",
				property: 'FunctionalYesNo',
				width: '3'
			}, {
				label: "Standard price",
				property: 'Indicat',
				width: '5'
			}, {
				label: "Shelf Life Gaurantee",
				property: 'EqFlNo',
				width: '10'
			}, {
				label: 'Code out date',
				property: 'Description',
				width: '15'
			}, {
				label: 'Code out date + 3 days',
				property: 'Description',
				width: '15'
			}, {
				label: 'Fiscal Week',
				property: 'Description',
				width: '15'
			}, {
				label: 'Cases on order before code out date',
				property: 'Description',
				width: '15'
			}, {
				label: 'Code out risk',
				property: 'Description',
				width: '15'
			}, {
				label: 'Cases to deliver between <= 3 days after code out',
				property: 'Description',
				width: '15'
			}, {
				label: 'ABC Classification',
				property: 'Description',
				width: '15'
			}, {
				label: 'Club',
				property: 'Description',
				width: '15'
			}
			, {
				label: 'Seasonal',
				property: 'Description',
				width: '15'
			}, {
				label: 'Brand Description',
				property: 'Description',
				width: '15'
			}
			];
		},
		onExport: function () {
			var aCols, qInfoData, oSettings, oSheet;
			aCols = this.createColumnConfig();
			qInfoData = this.getView().getModel("ExcelModel").getProperty('/excelSet');
			oSettings = {
				workbook: {
					columns: aCols
				},
				dataSource: qInfoData,
				fileName: 'At Risk Inventory Report.xlsx',
			};
			oSheet = new Spreadsheet(oSettings);
			oSheet.build()
				.then(function () {
					sap.m.MessageToast.show('Spreadsheet export has finished');
				})
				.finally(oSheet.destroy);
		}
		

	});
});