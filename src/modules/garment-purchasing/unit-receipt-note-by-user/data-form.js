import { inject, bindable, BindingEngine, observable, computedFrom } from 'aurelia-framework'
import { Service, InventoryService } from "./service";
import moment from 'moment';
var UnitLoader = require('../../../loader/unit-loader');
var SupplierLoader = require('../../../loader/garment-supplier-loader');
var StorageLoader = require('../../../loader/storage-loader');
var DeliveryOrderLoader = require('../../../loader/garment-delivery-order-for-unit-receipt-note-loader');
var DeliveryReturnLoader = require('../../../loader/garment-delivery-retur-loader');
var FabricLoader = require('../../../loader/garment-leftover-warehouse-expenditure-fabric-loader');
var AccLoader = require('../../../loader/garment-leftover-warehouse-expenditure-accessories-loader');
var UENLoader = require('../../../loader/garment-unit-expenditure-note-loader');

//var moment = require('moment');

@inject(Service,InventoryService, BindingEngine, Element)
export class DataForm {
    @bindable readOnly = false;
    @bindable data = {};
    @bindable error = {};
    @bindable title;
    @bindable unit;
    @bindable supplier;
    @bindable deliveryOrder;
    @bindable storage;
    @bindable deliveryReturn;
    @bindable URNType;
    @bindable expenditure;
    @bindable category;
    @bindable uen;

    typeOptions = ['PEMBELIAN','PROSES','GUDANG SISA','SISA SUBCON'];
    categoryOptions = ['FABRIC', 'ACCESSORIES'];

    filterDR={
        IsUsed :false
    };

    filterUnits={
        Description :"GARMENT"
    };

    constructor(service, inventoryService, bindingEngine, element) {
        this.service = service;
        this.bindingEngine = bindingEngine;
        this.element = element;
        this.inventoryService = inventoryService;

        this.auInputOptions = {
            label: {
                length: 4,
                align: "right"
            },
            control: {
                length: 5
            }
        };

        this.deliveryOrderItem = {
            columns: [
                { header: "No. Referensi PR" },
                { header: "No. RO" },
                { header: "Barang" },
                { header: "Jumlah" },
                { header: "Satuan" },
                { header: "Konversi" },
                { header: "Jumlah Kecil" },
                { header: "Satuan Kecil" },
                { header: "Buyer" },
                { header: "Artikel" },
                { header: "Keterangan" },
                { header: "Design/Color" },
            ],
            onRemove: function () {
                this.bind();
            }
        };

        this.deliveryReturnItemFabric={
            columns: [
                { header: "Kode Barang" },
                { header: "Nama Barang" },
                { header: "Keterangan Barang" },
                { header: "RO Asal" },
                { header: "Jumlah" },
                { header: "Satuan" },
                { header: "Design/Color" },
                { header: "Warna" },
                { header: "Lot" },
                { header: "Batch" },
                { header: "No Package" },
                { header: "Handling Unit" },
                { header: "Rak" },
                { header: "Box" },
                { header: "Level" },
                { header: "Area" },
            ],
            onRemove: function () {
                this.bind();
            }
        };

        this.deliveryReturnItem={
            columns: [
                { header: "Kode Barang" },
                { header: "Nama Barang" },
                { header: "Keterangan Barang" },
                { header: "RO Asal" },
                { header: "Jumlah" },
                { header: "Satuan" },
                { header: "Design/Color" },
            ],
            onRemove: function () {
                this.bind();
            }
        };

        this.expenditureItem={
            columns: [
                { field: 'IsSave', title: '',checkbox: true, sortable: false,width:20 },
                { header: "Kode Barang" },
                { header: "Nama Barang" },
                { header: "Keterangan Barang" },
                { header: "PO No" },
                { header: "RO Asal" },
                { header: "Jumlah" },
                { header: "Satuan" },
                { header: "Design/Color" },
            ],
        };
        this.expenditureItemSisa={
            columns: [
                { header: "Kode Barang" },
                { header: "Nama Barang" },
                { header: "Keterangan Barang" },
                { header: "PO No" },
                { header: "RO Asal" },
                { header: "Jumlah" },
                { header: "Satuan" },
                { header: "Design/Color" },
            ],
        };

    }

    filterExpend={
        IsUsed:false,
        ExpenditureDestination:"UNIT"
    };

    // filterUEN={
    //     IsReceived:false,
    //     'ExpenditureType=="SUBCON" OR ExpenditureType=="TRANSFER SUBCON"':true
    // };

    get filterUEN() {
        var filterUEN = {
            IsReceived:false,
            'ExpenditureType=="SUBCON" OR ExpenditureType=="TRANSFER SUBCON"':true
        };
        if(this.data.URNType == 'SISA SUBCON') {
            filterUEN.StorageName = this.data.Storage ? this.data.Storage.name : "";
        }
        return filterUEN;
    }


    @computedFrom("data.Id")
    get isEdit() {
        return (this.data.Id || '').toString() != '';
    }

    @computedFrom("data.Supplier", "data.Unit", "data.Storage")
    get filter() {
        var filter = {};
        if (this.data.Supplier) {
            filter.SupplierId = this.data.Supplier.Id;
            var storageName = this.data.Storage ? this.data.Storage.name : "";
            switch (storageName) {
                case "GUDANG INTERLINING":
                case "GUDANG ACCESSORIES":
                    filter.CodeRequirment = "BP";
                    break;

                case "GUDANG BAHAN BAKU":
                    filter.CodeRequirment = "BB";
                    break;

                case "GUDANG EMBALASE":
                    filter.CodeRequirment = "BE";
                    break;

                default:
                    filter.CodeRequirment = "";
                    break;
            }
        }
        // if (this.data.Unit) {
        //     filter.UnitId = this.data.Unit.Id;
        // }
            
        return filter;
    }

    @computedFrom("data.Unit", "data.URNType", "data.Category")
    get filterUnit() {
        var storageFilter = {}
        if (this.data.Unit) {
            storageFilter.UnitName = this.data.Unit.Name;
        }

        if((this.data.URNType == "GUDANG SISA" || this.data.URNType == "SISA SUBCON") && this.data.Unit) {
            if(this.data.URNType == "SISA SUBCON") {
                storageFilter={
                    UnitName: this.data.Unit.Name,
                    'name != "JASA"': true
                };
            }else{
                if(this.data.Category == "FABRIC") {
                    storageFilter={
                        UnitName: this.data.Unit.Name,
                        'name == "GUDANG BAHAN BAKU" AND name != "JASA"': true
                    };
                }else if(this.data.Category == "ACCESSORIES") {
                    storageFilter={
                        UnitName: this.data.Unit.Name,
                        'name != "GUDANG BAHAN BAKU" AND name != "JASA"': true
                    };
                }
            }
        }

        return storageFilter;
    }

    bind(context) {
        this.context = context;
        this.data = this.context.data;
        this.error = this.context.error;
        if (this.data && this.data.Items) {
        this.data.Items.forEach(item => {
            item.BatchView = item.Batch? moment.parseZone(item.Batch).utcOffset(7).format("YYYY-MM-DD"): null;
        });
        }
        if (!this.readOnly && !this.isEdit) {
            this.deliveryOrderItem.columns.push({ header: "" });
        }
        this.isDiffStorage=false;
        if(this.data.URNType=="PROSES"){
            this.isProcess=true;
        }
        else if(this.data.URNType=="GUDANG LAIN"){
            this.isProcess=false;
            this.isDiffStorage=true;
        }
        else{
            this.isProcess=false;
        }
    }

    supplierChanged(newValue, oldValue) {
        var selectedSupplier = newValue;

        if (selectedSupplier) {
            this.data.Supplier = selectedSupplier;
        }
        else {
            this.data.Supplier = null;
        }

        this.resetErrorDeliveryOrder();
        this.context.deliveryOrderAU.editorValue = "";
        this.data.DOId = null;
        this.data.DONo = null;
        if (this.context.deliveryOrderAU) {
            this.context.deliveryOrderAU.editorValue = "";
            this.context.deliveryOrderAU._suggestions = [];
        }
        this.deliveryOrder = null;
    }

    unitChanged(newValue, oldValue) {
        var selectedUnit = newValue;

        if (selectedUnit) {
            this.data.Unit = selectedUnit;
        }
        else {
            this.data.Unit = null;
        }

        this.resetErrorDeliveryOrder();
        if (this.context.storageViewModel) {
            this.context.storageViewModel.editorValue = "";
        }
        if (this.context.deliveryOrderAU) {
            this.context.deliveryOrderAU.editorValue = "";
        }
        this.data.DOId = null;
        this.data.DONo = null;
        this.storage = null;
        this.data.Storage = null;
        // this.data.IsStorage = false;
    }

    async deliveryReturnChanged(newValue, oldValue){
        var selectedDR=newValue;
        this.data.UnitFrom=null;
        this.data.StorageFrom=null;
        if(selectedDR){
            this.data.ReturnDate=selectedDR.ReturnDate;
            this.data.Unit=selectedDR.Unit;
            this.unit=selectedDR.Unit;
            this.Storage=selectedDR.Storage.Name;
            this.data.Unit=selectedDR.Unit;
            this.data.ReturnType=selectedDR.ReturnType;
            this.data.UnitDONo=selectedDR.UnitDONo;
            this.data.UENNo=selectedDR.UENNo;
            this.data.DRId=selectedDR.Id;
            this.data.DRNo=selectedDR.DRNo;
            this.data.Article=selectedDR.Article;
            this.data.RONo=selectedDR.RONo;
            this.data.Storage=selectedDR.Storage;
            this.data.Storage={
                _id:selectedDR.Storage.Id,
                name:selectedDR.Storage.Name,
                code:selectedDR.Storage.Code
            }
           // this.data.Items=[];
            var DRItems=[];
            var UnitDO= await this.service.getUnitDOById(selectedDR.UnitDOId);
            
            var OldUnitDO={};
            if(UnitDO.UnitDOFromId){
                OldUnitDO=await this.service.getUnitDOById(UnitDO.UnitDOFromId);
                
                this.data.UnitFrom=OldUnitDO.UnitSender;
                this.data.StorageFrom=OldUnitDO.Storage;

                this.data.UnitSender=OldUnitDO.UnitRequest.Name;
                this.data.StorageSender=OldUnitDO.StorageRequest.name;
            }
            
            for(var dritem of selectedDR.Items ){
                var dup= UnitDO.Items.find(a=>a.Id==dritem.UnitDOItemId);
                var DRItem={};
                if(dup){
                    var oldURN=await this.service.getById(dup.URNId);
                    if(oldURN.URNType=="GUDANG LAIN"){
                        this.isDiffStorage=true;
                    }
                    var same= oldURN.Items.find(a=>a.Id==dup.URNItemId);
                    if(same){
                        DRItem.DRId= dritem.DRId;
                        DRItem.DesignColor= dritem.DesignColor;
                        DRItem.DRItemId= dritem.Id;
                        DRItem.UENItemId=dritem.UENItemId;
                        DRItem.UnitDOItemId=dritem.UnitDOItemId;
                        DRItem.PricePerDealUnit= same.PricePerDealUnit;
                        DRItem.SmallUom=dritem.Uom;
                        DRItem.SmallQuantityE=dritem.Quantity;
                        DRItem.SmallQuantity=DRItem.SmallQuantityE;
                        DRItem.Product= dritem.Product;
                        DRItem.Product.Remark=dup.ProductRemark;
                        DRItem.Article=same.Article;
                        DRItem.Conversion=parseFloat(same.Conversion);
                        DRItem.EPOItemId=dup.EPOItemId;
                        DRItem.PRId= same.PRId;
                        DRItem.PRNo=same.PRNo;
                        DRItem.DODetailId= dup.DODetailId;
                        DRItem.POItemId=dup.POItemId;
                        DRItem.POSerialNumber=dup.POSerialNumber;
                        DRItem.PRItemId=dup.PRItemId;
                        DRItem.POId=same.POId;
                        DRItem.Uom= same.Uom;
                        DRItem.Quantity= DRItem.SmallQuantity/DRItem.Conversion;
                        DRItem.RONo=dritem.RONo;
                        DRItem.ReceiptQuantity=DRItem.SmallQuantity/DRItem.Conversion;
                        DRItem.ReceiptCorrection=DRItem.SmallQuantity/DRItem.Conversion;
                        DRItem.OrderQuantity=0;
                        DRItem.DOCurrencyRate=dup.DOCurrency.Rate;
                        DRItem.Rack = dritem.Rack,
                        DRItem.Level = dritem.Level,
                        DRItem.Box = dritem.Box,
                        DRItem.Colour= dritem.Colour,
                        DRItem.Area = dritem.Area,
                        DRItem.IsCMT = dritem.IsCMT, 
                        DRItem.Lot = dritem.Lot,
                        DRItem.NoPackage = dritem.NoPackage,
                        DRItem.HandlingUnitId = dritem.HandlingUnitId,
                        DRItem.HandlingUnit = dritem.HandlingUnit,
                        DRItem.Batch = dritem.Batch,
                        DRItem.BatchView = dritem.Batch ? moment.parseZone(dritem.Batch).utcOffset(7).format("YYYY-MM-DD") : null,        
                        DRItem.LocationCode = dritem.LocationCode;
                        DRItem.URNItemIdOrigin = dritem.URNItemId;
                        DRItems.push(DRItem)
                    }
                }
            }
            this.data.DRItems=DRItems;
        }
        else{
            
            this.deliveryOrder=null;
            this.unit=null;
            this.storage=null;
            this.data.Storage=null;
            this.data.ReturnDate=null;
            this.data.ReturnType="";
            this.data.Unit=null;
            this.data.UnitDONo="";
            this.data.UENNo="";
            this.data.DRId=null;
            this.data.DRNo="";
            this.data.Article="";
            this.data.RONo="";
            this.supplier=null;
            this.data.UnitFrom=null;
            this.data.StorageFrom=null;
            this.data.Items = [];
            this.data.DRItems = [];
        }
    }

    URNTypeChanged(newValue){
        this.data.URNType=newValue;
        if(this.data.URNType=="PROSES"){
            this.isProcess=true;
            this.data.Storage=null;
            this.data.ReturnDate=null;
            this.data.ReturnType="";
            this.data.Unit=null;
            this.data.UnitDONo="";
            this.data.UENNo="";
            this.data.DRId=null;
            this.data.DRNo="";
            this.data.Article="";
            this.data.RONo="";
            this.data.UnitFrom=null;
            this.data.StorageFrom=null;
            this.data.ExpenditureId=null;
            this.data.ExpenditureNo="";
            this.data.Category="";
            if(this.data.Items){
                this.data.Items.splice(0);
            }

            if (this.context.supplierViewModel) {
                this.context.supplierViewModel.editorValue = "";
                this.context.supplierViewModel._suggestions = [];
            }
            this.supplier = null;
            if (this.context.unitViewModel) {
                this.context.unitViewModel.editorValue = "";
                this.context.unitViewModel._suggestions = [];
            }
            this.unit = null;
            if (this.context.expenditureViewModel) {
                this.context.expenditureViewModel.editorValue = "";
                this.context.expenditureViewModel._suggestions = [];
            }
            this.expenditure = null;
            if (this.context.storageViewModel) {
            this.context.storageViewModel.editorValue = "";
            this.context.storageViewModel._suggestions = [];
            }
            this.storage = null;
            if (this.context.deliveryOrderAU) {
                this.context.deliveryOrderAU.editorValue = "";
                this.context.deliveryOrderAU._suggestions = [];
            }
            this.deliveryOrder = null;
            if (this.context.uenViewModel) {
                this.context.uenViewModel.editorValue = "";
                this.context.uenViewModel._suggestions = [];
            }
            this.uen = null;
            this.category=null;
            this.resetErrorItems();
        }
        else if(this.data.URNType=="GUDANG SISA"){
            this.isProcess=false;
            this.deliveryReturn=null;
            this.data.Storage=null;
            this.data.ReturnType="";
            this.data.UENNo="";
            this.data.ReturnDate=null;
            this.data.Unit=null;
            this.data.UnitDONo="";
            this.data.DRId=null;
            this.data.DRNo="";
            this.data.Article="";
            this.data.RONo="";
            this.data.UnitFrom=null;
            this.data.StorageFrom=null;
            if(this.data.Items){
                this.data.Items.splice(0);
            }
            if (this.context.supplierViewModel) {
                this.context.supplierViewModel.editorValue = "";
                this.context.supplierViewModel._suggestions = [];
            }
            this.supplier = null;
            if (this.context.unitViewModel) {
                this.context.unitViewModel.editorValue = "";
                this.context.unitViewModel._suggestions = [];
            }
            this.unit = null;
            if (this.context.expenditureViewModel) {
                this.context.expenditureViewModel.editorValue = "";
                this.context.expenditureViewModel._suggestions = [];
            }
            this.expenditure = null;
            if (this.context.storageViewModel) {
            this.context.storageViewModel.editorValue = "";
            this.context.storageViewModel._suggestions = [];
            }
            this.storage = null;
            if (this.context.deliveryOrderAU) {
                this.context.deliveryOrderAU.editorValue = "";
                this.context.deliveryOrderAU._suggestions = [];
            }
            this.deliveryOrder = null;
            if (this.context.uenViewModel) {
                this.context.uenViewModel.editorValue = "";
                this.context.uenViewModel._suggestions = [];
            }
            this.uen = null;
            this.category=null;
            this.resetErrorItems();
        }
        else{
            this.isProcess=false;
            this.deliveryReturn=null;
            this.data.ReturnType="";
            this.data.UENNo="";
            this.data.Storage=null;
            this.data.ReturnDate=null;
            this.data.Unit=null;
            this.data.UnitDONo="";
            this.data.DRId=null;
            this.data.DRNo="";
            this.data.Article="";
            this.data.RONo="";
            this.data.UnitFrom=null;
            this.data.StorageFrom=null;
            this.data.ExpenditureId=null;
            this.data.ExpenditureNo="";
            this.data.Category="";
            if(this.data.Items){
                this.data.Items.splice(0);
            }
            if (this.context.supplierViewModel) {
                this.context.supplierViewModel.editorValue = "";
                this.context.supplierViewModel._suggestions = [];
            }
            this.supplier = null;
            if (this.context.unitViewModel) {
                this.context.unitViewModel.editorValue = "";
                this.context.unitViewModel._suggestions = [];
            }
            this.unit = null;
            if (this.context.expenditureViewModel) {
                this.context.expenditureViewModel.editorValue = "";
                this.context.expenditureViewModel._suggestions = [];
            }
            this.expenditure = null;
            if (this.context.storageViewModel) {
            this.context.storageViewModel.editorValue = "";
            this.context.storageViewModel._suggestions = [];
            }
            this.storage = null;
            if (this.context.deliveryOrderAU) {
                this.context.deliveryOrderAU.editorValue = "";
                this.context.deliveryOrderAU._suggestions = [];
            }
            this.deliveryOrder = null;
            if (this.context.uenViewModel) {
                this.context.uenViewModel.editorValue = "";
                this.context.uenViewModel._suggestions = [];
            }
            this.uen = null;
            this.category=null;
            this.resetErrorItems();
        }
    }

    deliveryOrderChanged(newValue, oldValue) {
        var selectedDo = newValue;
        if (selectedDo) {
            this.data.DOId = selectedDo.Id;
            this.data.DONo = selectedDo.doNo;
            var selectedItem = selectedDo.items || [];

            var _items = [];
            for (var item of selectedItem) {
                for (var fulfillment of item.fulfillments) {
                    var _item = {};

                    _item.DODetailId = fulfillment.Id;

                    _item.EPOItemId = fulfillment.ePOItemId;

                    _item.PRId = fulfillment.pRId;
                    _item.PRNo = fulfillment.pRNo;
                    _item.PRItemId = fulfillment.pRItemId;

                    _item.POId = fulfillment.pOId;
                    _item.POItemId = fulfillment.pOItemId;
                    _item.POSerialNumber = fulfillment.poSerialNumber;

                    _item.Product = fulfillment.product;
                    _item.Product.Remark = fulfillment.productRemark;

                    _item.RONo = fulfillment.rONo;

                    _item.ReceiptQuantity = fulfillment.doQuantity - fulfillment.receiptQuantity;

                    _item.Uom = fulfillment.purchaseOrderUom;

                    _item.PricePerDealUnit = fulfillment.pricePerDealUnit;

                    _item.Conversion = fulfillment.conversion;

                    _item.SmallUom = fulfillment.smallUom;

                    _item.Article = fulfillment.article;

                    _item.Buyer =  { Name : fulfillment.buyer.name };
                    _item.IsCMT = fulfillment.IsCMT;
                    if (_item.ReceiptQuantity > 0)
                        _items.push(_item);
                }
            }
            this.data.Items = _items;
        }
        else {
            this.data.DOId = null;
            this.data.DONo = null;
            this.data.Items = [];
        }
        this.resetErrorItems();
    }

    storageChanged(newValue) {
        var selectedStorage = newValue;
        if (selectedStorage) {
            if (selectedStorage._id) {
                this.data.Storage = selectedStorage;
                if(this.URNType !== 'GUDANG SISA' && this.URNType !== 'SISA SUBCON'){
                    if (this.context.deliveryOrderAU) {
                        this.context.deliveryOrderAU.editorValue = "";
                    }
                    this.deliveryOrder = null;
                    this.data.DOId = null;
                    this.data.DONo = null;
                    this.data.Items = [];
                    this.resetErrorItems();
                    this.resetErrorDeliveryOrder();
                }
                if(this.URNType == 'SISA SUBCON') {
                    if (this.context.uenViewModel) {
                        this.context.uenViewModel.editorValue = "";
                    }
                    this.uen = null;
                    this.data.UENId=null;
                    this.data.UENNo= null;
                    if(this.data.Items){
                        this.data.Items.splice(0);
                    }
                }
            }
            else {
                this.storage = null;
                this.data.Storage = null;
                if(this.URNType !== 'GUDANG SISA' && this.URNType !== 'SISA SUBCON'){
                    if (this.context.deliveryOrderAU) {
                        this.context.deliveryOrderAU.editorValue = "";
                    }
                    this.deliveryOrder = null;
                    this.data.DOId = null;
                    this.data.DONo = null;
                    this.data.Items = [];
                    this.resetErrorItems();
                    this.resetErrorDeliveryOrder();
                }
                if(this.URNType == 'SISA SUBCON') {
                    if (this.context.uenViewModel) {
                        this.context.uenViewModel.editorValue = "";
                    }
                    this.uen = null;
                    this.data.UENId=null;
                    this.data.UENNo= null;
                    if(this.data.Items){
                        this.data.Items.splice(0);
                    }
                }
                
            }
        }
        else {
            this.storage = null;
            this.data.Storage = undefined;
            if(this.URNType !== 'GUDANG SISA' && this.URNType !== 'SISA SUBCON'){
                    if (this.context.deliveryOrderAU) {
                        this.context.deliveryOrderAU.editorValue = "";
                    }
                    this.deliveryOrder = null;
                    this.data.DOId = null;
                    this.data.DONo = null;
                    this.data.Items = [];
                    this.resetErrorItems();
                    this.resetErrorDeliveryOrder();
                }
                if(this.URNType == 'SISA SUBCON') {
                    if (this.context.uenViewModel) {
                        this.context.uenViewModel.editorValue = "";
                    }
                    this.uen = null;
                    this.data.UENId=null;
                    this.data.UENNo= null;
                    if(this.data.Items){
                        this.data.Items.splice(0);
                    }
                }

        }
    }

    resetErrorDeliveryOrder() {
        if (this.error) {
            if (this.error.DeliveryOrder) {
                this.error.DeliveryOrder = null;
            }
            if (this.error.Storage) {
                this.error.Storage = null;
            }
        }
    }

    resetErrorItems() {
        if (this.error) {
            if (this.error.Storage) {
                this.error.Storage = null;
            }
            if (this.error.Items) {
                this.error.Items = null;
            }
        }
    }

    get unitLoader() {
        return UnitLoader;
    }

    get supplierLoader() {
        return SupplierLoader;
    }

    get supplierQuery(){
        var result = { "Active" : true }
        return result;   
    }

    get deliveryOrderLoader() {
        return DeliveryOrderLoader;
    }

    get storageLoader() {
        return StorageLoader;
    }

    get uenLoader() {
        return UENLoader;
    }

    storageView = (storage) => {
        if (storage.unit) {
            return `${storage.unit.name} - ${storage.name}`;
        } else {
            return `${storage.name}`;
        }
    }

    unitView = (unit) => {
        return `${unit.Code} - ${unit.Name}`;
    }

    supplierView = (supplier) => {
        return `${supplier.code} - ${supplier.name}`;
    }

    get deliveryReturnLoader() {
        return DeliveryReturnLoader;
    }

    get fabricLoader() {
        return FabricLoader;
    }

    get accLoader() {
        return AccLoader;
    }

    async expenditureChanged(newValue){
        this.data.ExpenditureId=null;
        this.data.ExpenditureNo="";
        this.unit=null;
        if(this.data.Items){
            this.data.Items.splice(0);
        }
        if(newValue){
            this.data.ExpenditureId=newValue.Id;
            this.data.ExpenditureNo=newValue.ExpenditureNo;
            var items=[];
            if(this.data.Category=='FABRIC'){
                var fabExpend= await this.inventoryService.getFabricById(this.data.ExpenditureId);
                
                this.data.Unit=fabExpend.UnitExpenditure;
                items=fabExpend.Items;
            }
            else{
                var accExpend= await this.inventoryService.getAccById(this.data.ExpenditureId);
                
                this.data.Unit=accExpend.UnitExpenditure;
                items=accExpend.Items;
            }
            this.unit=this.data.Unit;
            for(var expendItem of items){
                var item={};
                var stock= await this.inventoryService.getStockById(expendItem.StockId);
                var epoItem = await this.service.searchEPO({ filter: JSON.stringify({ PO_SerialNumber: expendItem.PONo}), Keyword:expendItem.PONo });
                var epoItemData=epoItem.data[0];
                
                item.Conversion=1;
                item.POSerialNumber=expendItem.PONo;
                item.SmallQuantity=expendItem.Quantity;
                item.ReceiptQuantity=expendItem.Quantity;
                item.SmallUom=expendItem.Uom;
                item.Uom=expendItem.Uom;
                item.Product=stock.Product;
                item.CorrectionConversion=1;
                item.DOCurrencyRate=1;
                item.OrderQuantity=0;
                item.PricePerDealUnit=stock.BasicPrice;
                item.ExpenditureItemId=expendItem.Id;
                item.RONo=epoItemData.RONo;
                item.Product.Remark= expendItem.PONo + "; " + epoItemData.RONo + "; " + epoItemData.Article;
                item.NoPackage=expendItem.NoPackage;
                item.URNItemIdOrigin=expendItem.URNItemId;
                this.data.Items.push(item);
                
            }
        }
    }

    categoryChanged(newValue){
        this.data.ExpenditureId=null;
        this.data.ExpenditureNo="";
        this.expenditure=null;
        this.unit=null;
        if (this.context.expenditureViewModel) {
            this.context.expenditureViewModel.editorValue = "";
            this.context.expenditureViewModel._suggestions = [];
        }

        if(this.data.Items){
            this.data.Items.splice(0);
        }
        if(this.data.DRItems){
            this.data.DRItems.splice(0);
        }
        this.data.Category=newValue;
    }

    async uenChanged(newValue){
        this.data.UENId=null;
        this.data.UENNo= null;
        if(this.data.Items){
            this.data.Items.splice(0);
        }
        if(newValue){
            this.data.UENId=newValue.Id;
            this.data.UENNo= newValue.UENNo;
            var uen= await this.service.getUENById(this.data.UENId);
            var items=uen.Items;
            for(var i of items){
                var item={};
                item.Product={
                    Id:i.ProductId,
                    Name:i.ProductName,
                    Code:i.ProductCode,
                    Remark:i.ProductRemark
                };
                item.SmallQuantity=i.Quantity;
                item.SmallUom={
                    Id:i.UomId,
                    Unit:i.UomUnit
                };
                item.Uom={
                    Id:i.UomId,
                    Unit:i.UomUnit
                }
                item.PRItemId=i.PRItemId;
                item.DODetailId=i.DODetailId;
                item.EPOItemId=i.EPOItemId;
                item.POItemId=i.POItemId;
                item.POSerialNumber=i.POSerialNumber;
                item.RONo=i.RONo;
                item.PricePerDealUnit=i.PricePerDealUnit;
                item.DesignColor=i.DesignColor;
                item.Conversion=1;
                item.UENItemId=i.Id;
                item.IsCMT=i.IsCMT;
                item.Rack = i.Rack,
                item.Level = i.Level,
                item.Box = i.Box,
                item.Colour= i.Colour,
                item.Area = i.Area,
                item.Lot = i.Lot,
                item.NoPackage = i.NoPackage,
                item.HandlingUnitId = i.HandlingUnitId,
                item.HandlingUnit = i.HandlingUnit,
                item.Batch = i.Batch,
                item.BatchView = i.Batch ? moment.parseZone(i.Batch).utcOffset(7).format("YYYY-MM-DD") : null,        
                item.LocationCode = i.LocationCode;
                item.URNItemIdOrigin = i.URNItemId;
                var unitDOItem= await this.service.getUnitDOItemById(i.UnitDOItemId);
                item.DOCurrencyRate=unitDOItem.DOCurrency.Rate;
                this.data.Items.push(item);

            }
        }
    }
} 