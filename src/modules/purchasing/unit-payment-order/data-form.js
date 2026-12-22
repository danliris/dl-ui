import { inject, bindable, containerless, computedFrom, BindingEngine } from 'aurelia-framework'
import { Service } from "./service";
import FileHelper from '../../../utils/file-helper';
var SupplierLoader = require('../../../loader/supplier-loader');
var CurrencyLoader = require('../../../loader/currency-in-garment-currency-loader');
var IncomeTaxLoader = require('../../../loader/income-tax-loader');
var DivisionLoader = require('../../../loader/division-loader');
var CategoryLoader = require('../../../loader/category-loader');
var VatTaxLoader = require('../../../loader/vat-tax-loader');
var TOPLoader = require('../../../loader/term-of-payments-new-loader');

@containerless()
@inject(Service, BindingEngine)
export class DataForm {
    @bindable readOnly = false;
    @bindable data = {};
    @bindable error = {};
    @bindable title;
    @bindable selectedSupplier;
    @bindable selectedCurrency;
    @bindable selectedIncomeTax;
    @bindable selectedVatTax;
    @bindable selectedDivision;
    @bindable selectedCategory;
    @bindable isImport = false;
    @bindable top;

    IncomeTaxByOptions = ["", "Supplier", "Dan Liris"];
    //termPaymentOptions = ['CASH', 'KREDIT', 'DP (DOWN PAYMENT) + BP (BALANCE PAYMENT)', 'DP (DOWN PAYMENT) + TERMIN 1 + BP (BALANCE PAYMENT)', 'RETENSI'];
    importInfo = ['', 'CIF', 'FOB', 'CNF', 'DDU', 'DDP', 'EX WORK', 'OTHERS'];
    controlOptions = {
        label: {
            length: 4
        },
        control: {
            length: 5
        }
    }

    // itemsColumns = [{ header: "Nomor Bon Unit- Nomor Surat Jalan", value: "unitReceiptNote.no" }];

    itemsInfo = {
        columns: [{ header: "Nomor Bon Unit- Nomor Surat Jalan", value: "unitReceiptNote.no" }],
        onAdd: function() {
            this.context.ItemsCollection.bind();
            this.data.items.push({ unitReceiptNote: { no: "" } });
        }.bind(this)
    };

    constructor(service, bindingEngine) {
        this.service = service;
        this.bindingEngine = bindingEngine;

    }

    bind(context) {
        this.context = context;
        this.data = this.context.data;
        this.error = this.context.error;
                this.data.DocumentsFile = this.data.DocumentsFile || [];
        this.data.DocumentsFileName = this.data.DocumentsFileName || [];
        this.documentsPathTemp = [].concat(this.data.DocumentsPath || []);
        this.previewWidth = 60;
        this.previewHeight = 600;
        this.hasCreate = true;
        if (this.data) {
            this.hasCreate = false;
            this.isImport = this.data.import;
        }
        //console.log(this.context);

         if (this.data && this.data.TermOfPaymentD365) {
            this.top = {
                Description: this.data.paymentMethod,
            };
    }
    }

    @computedFrom("data._id")
    get isEdit() {
        return (this.data._id || '').toString() != '';
    }

    @computedFrom("data.division", "data.supplier", "data.category", "data.paymentMethod", "data.currency", "data.useIncomeTax", "data.incomeTax", "data.useVat", "data.incomeTaxBy")
    get filter() {
        var filter = {
            DivisionId: this.data.division ? this.data.division._id : this.data.division,
            SupplierId: this.data.supplier ? this.data.supplier._id : this.data.supplier,
            CategoryId: this.data.category ? this.data.category._id : this.data.category,
            PaymentMethod: this.data.paymentMethod,
            CurrencyCode: (this.data.currency || {}).code || (this.data.currency || {}).Code || "",
            UseIncomeTax: this.data.useIncomeTax,
            IncomeTaxId: this.data.incomeTax ? this.data.incomeTax._id : null,
            UseVat: this.data.useVat ? true : false,
            incomeTaxBy: this.data.incomeTaxBy ? this.data.incomeTaxBy : "",
            CategoryCode: this.data.category ? this.data.category.code : this.data.category,
        }
        return filter;
    }

    selectedDivisionChanged(newValue) {
        var _selectedDivision = newValue;
        if (_selectedDivision.Id || _selectedDivision._id) {
            this.data.division = _selectedDivision;
            this.data.divisionId = _selectedDivision.Id || _selectedDivision._id || "";
            this.data.division._id = this.data.divisionId;
        }
        this.resetErrorItems();
    }

    selectedSupplierChanged(newValue) {
        var _selectedSupplier = newValue;
        if (_selectedSupplier._id) {
            this.data.supplier = _selectedSupplier;
            this.data.supplierId = _selectedSupplier._id ? _selectedSupplier._id : "";
            this.isImport = _selectedSupplier.import;
        }
        this.resetErrorItems();
    }

    selectedCategoryChanged(newValue) {
        var _selectedCategory = newValue;
        if (_selectedCategory._id) {
            this.data.category = _selectedCategory;
            this.data.categoryId = _selectedCategory._id ? _selectedCategory._id : "";
        }
        this.resetErrorItems();
    }

    // paymentMethodChanged(e) {
    //     var selectedPayment = e.srcElement.value;
    //     if (selectedPayment) {
    //         this.data.paymentMethod = selectedPayment ? selectedPayment : "";
    //     }
    //     this.resetErrorItems();
    // }

    selectedCurrencyChanged(newValue) {
        var _selectedCurrency = newValue;
        if (_selectedCurrency.Id) {
            this.data.currency = _selectedCurrency;
            this.data.currency._id = _selectedCurrency.Id;
        }
        this.resetErrorItems();
    }

    incomeTaxByChanged(e) {
        this.data.items = [];
    }

    selectedIncomeTaxChanged(newValue) {
        var _selectedIncomeTax = newValue || {};
        if (_selectedIncomeTax.Id) {
            this.data.incomeTax = _selectedIncomeTax;
            this.data.incomeTax._id = _selectedIncomeTax.Id;
            this.data.incomeTaxRate = _selectedIncomeTax.rate ? _selectedIncomeTax.rate : 0;
        } else {
            this.data.incomeTax = {};
        }
        this.resetErrorItems();
    }

    selectedVatTaxChanged(newValue) {
        var _selectedVatTax = newValue || {};
        console.log(_selectedVatTax);
        if (!_selectedVatTax) {
         
          this.data.vatTax = {};
          
        } else if (_selectedVatTax._id || _selectedVatTax.Id) {
          this.data.vatTaxRate = _selectedVatTax.rate ? _selectedVatTax.rate : 0;
          this.data.useVatTax = true;
         
          this.data.vatTax = _selectedVatTax;
          this.data.vatTax._id = _selectedVatTax.Id || _selectedVatTax._id;

        
        }
      }

    useIncomeTaxChanged(e) {
        this.data.items = [];
        this.selectedIncomeTax = null;
        this.data.incomeTax = {};
        this.data.incomeTaxRate = 0;
        this.data.incomeTaxNo = "";
        this.data.incomeTaxDate = null;
        this.data.incomeTaxBy = "";
    }

    async useVatChanged(e) {
        this.data.items = [];
        this.data.vatNo = "";
        this.data.vatDate = null;
        var selectedUseVat = e.srcElement.checked || false;
        this.data.useVat = selectedUseVat;
    
        if(this.data.useVat){
    
            let info = {
                keyword:'',
                order: '{ "Rate" : "desc" }',
                size: 1,
            };
  
            var defaultVat = await this.service.getDefaultVat(info);
            console.log(defaultVat);
  
            if(defaultVat.length > 0){
                if(defaultVat[0]){
                    if(defaultVat[0].Id){
                       // this.data.vatTax = defaultVat[0];
                        
                        
                        this.selectedVatTax = defaultVat[0];
                        console.log(this.selectedVatTax);
                        //this.data.vatTax = this.selectedVatTax;
                        this.data.vatTax= {
                          _id : this.selectedVatTax.Id || this.selectedVatTax._id,
                          rate : this.selectedVatTax.Rate || this.selectedVatTax.rate
                        } 
  
                        console.log(this.data.vatTax);
                        //this.data.vatTax.rate = this.selectedVatTax.Rate || this.selectedVatTax.rate;
                    }
                }
            }
       } else {
        this.data.vatTax = {};


       }
    }

    resetErrorItems() {
        this.data.items = [];
        if (this.error) {
            if (this.error.items) {
                this.error.items = [];
            }
        }
    }

    divisionView = (division) => {
        return division.name || division.Name
    }

    supplierView = (supplier) => {
        return `${supplier.code} - ${supplier.name}`
    }

    categoryView = (category) => {
        return `${category.code} - ${category.name}`
    }

    currencyView = (currency) => {
        return currency.code || currency.Code
    }

    incomeTaxView = (incomeTax) => {
        return `${incomeTax.name} - ${incomeTax.rate}`
    }

    vatTaxView = (vatTax) => {
        return vatTax.rate ? `${vatTax.rate}` : `${vatTax.Rate}`;
      }

    get divisionLoader() {
        return DivisionLoader;
    }

    get supplierLoader() {
        return SupplierLoader;
    }

    get supplierQuery(){
        var result = { "Active" : true }
        return result;   
    }

    get categoryLoader() {
        return CategoryLoader;
    }

    get currencyLoader() {
        return CurrencyLoader;
    }

    get incomeTaxLoader() {
        return IncomeTaxLoader;
    }

    get vatTaxLoader() {
        return VatTaxLoader;
    }

    get topLoader() {
    return TOPLoader;
    }

    topLoaderView = (item) => {
        return [item.Code, item.Description]
            .filter(value =>
                value !== undefined &&
                value !== null &&
                value.toString().trim().length > 0
            )
            .join(" - ");
    }

    topChanged(newValue, oldValue) {

        var oldCode = oldValue && oldValue.Code? oldValue.Code: "";
        var newCode = newValue && newValue.Code? newValue.Code: "";

        if (newValue && newValue.Code) 
            {
            this.data.paymentMethod = newValue.Description || "";

        } else {
            this.data.paymentMethod = "";
        }

        if (oldCode && oldCode !== newCode) {
            this.resetErrorItems();
        }
    }

    addItems = (e) => {
        this.data.items.push({ unitReceiptNote: { no: "" } })
    };

        onAddDocument() {
        this.data.DocumentsFile.push("");
        this.data.DocumentsFileName.push("");
        this.documentsPathTemp.push("");
    }

    onRemoveDocument(index) {
        this.data.DocumentsFile.splice(index, 1);
        this.data.DocumentsFileName.splice(index, 1);
        this.documentsPathTemp.splice(index, 1);
    }

    downloadDocument(index) {
        const link = document.createElement("a");
        link.href = this.data.DocumentsFile[index];
        link.download = this.data.DocumentsFileName[index];
        link.click();
    }

        previewDocument(index) {
        FileHelper.previewDocument(this, this.data.DocumentsFile, this.data.DocumentsFileName, index);
    }

    documentInputChanged(index) {
        const input = document.getElementById('documentInput' + index);
        const file = input.files[0];
        if (!file) return;

        if (file.size > 52428800) {
            input.value = "";
            this.data.DocumentsFile[index] = "";
            this.data.DocumentsFileName[index] = "";
            alert("Maximum Document Size is 50 MB");
            return;
        }

        const reader = new FileReader();
        reader.onload = event => {
            this.data.DocumentsFile[index] = event.target.result;
            this.data.DocumentsFileName[index] = file.name;
        };
        reader.readAsDataURL(file);
    }
}