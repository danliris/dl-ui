
import { computedFrom } from 'aurelia-framework';

export class DeliveryOrderItem {
    conversionError = '';

    async activate(context) {
        this.data = context.data;
        this.error = context.error;
        this.readOnly = context.options.readOnly;

        if (!this.data.Buyer) {
            this.data.Buyer = { Name: "" };
        }
    }

    get product() {
        return `${this.data.Product.Code} - ${this.data.Product.Name}`;
    }

    @computedFrom("data.ReceiptQuantity", "data.Conversion")
    get SmallQuantity() {
        var conversion = Number(this.data.Conversion);
        var receiptQuantity = Number(this.data.ReceiptQuantity);

        if (
            this.data.Conversion === null ||
            this.data.Conversion === undefined ||
            this.data.Conversion === '' ||
            !Number.isFinite(conversion) ||
            conversion <= 0 ||
            !Number.isFinite(receiptQuantity)
        ) {
            this.data.SmallQuantity = 0;
            return 0;
        }

        var quantity = receiptQuantity * conversion;

        this.data.SmallQuantity = Number(quantity.toFixed(2));

        return this.data.SmallQuantity;
    }

    @computedFrom("data.Conversion")
    get conversionText() {
        var value = Number(this.data.Conversion);

        if (
            this.data.Conversion === null ||
            this.data.Conversion === undefined ||
            this.data.Conversion === '' ||
            !Number.isFinite(value) ||
            value <= 0
        ) {
            return '';
        }

        return value.toLocaleString('id-ID', {
            minimumFractionDigits: 4,
            maximumFractionDigits: 4
        });
    }

    controlOptions = {
        control: {
            length: 12
        }
    };
}
