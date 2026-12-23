import { inject, Lazy } from 'aurelia-framework';
import { Router } from 'aurelia-router';
import { Service } from './service';
import { Base64Helper } from '../../../utils/base-64-coded-helper';


@inject(Router, Service)
export class View {
    
    constructor(router, service) {
        this.router = router;
        this.service = service;
        this.hasCancel = true;
        this.hasEdit = true;
        this.hasDelete = true;
    }

    async activate(params) {
        var id = params.id;
        let decoded = Base64Helper.decode(id);
        id = decoded;
        this.hasEdit = true;
        this.hasDelete = true;
        this.data = await this.service.getById(id);
        this.currency = this.data.currency;
        this.supplier = this.data.supplier;
        this.data.isView = true;

        // lampiran dari Invoice (preview saja)
        this.data.DocumentsFile = [];
        this.data.DocumentsFileName = [];
        this.data.DocumentsInvoiceNo = [];
        try {
            const documents = (await this.service.getDocuments(id)) || [];
            documents.forEach(invoice => {
                (invoice.DocumentsFileName || []).forEach((name, i) => {
                    this.data.DocumentsFile.push(invoice.DocumentsFile[i]);
                    this.data.DocumentsFileName.push(name);
                    this.data.DocumentsInvoiceNo.push(invoice.invoiceNo);
                });
            });
        } catch (e) {
            console.error("Gagal memuat file dokumen", e);
        }

        if (!this.data.isEdit){
            this.hasEdit = false;
            this.hasDelete = false;
        }
    }

    cancel(event) {
        var r = confirm("Apakah anda yakin akan keluar?")
        if (r == true) {
            this.router.navigateToRoute('list');
        }
    }

    edit(event) {
        const encoded = Base64Helper.encode(this.data.Id);
        var r = confirm("Apakah anda yakin akan mengubah data ini?")
        if (r == true) {
            this.router.navigateToRoute('edit', { id: encoded });
        }
    }

    delete(event) {
        var r = confirm("Apakah anda yakin akan menghapus data ini?")
        if (r == true) {
            this.service.delete(this.data).then(result => {
                this.cancel();
            });
        }
    }
}
