import React from 'react';
import ReactDOM from 'react-dom';
import TextboxReact from '../../src/components/form/basic/react/textbox-react.jsx';
import { Autocomplete } from '../../src/au-components/form/autocomplete/autocomplete';
import { DataForm } from '../../src/modules/sales/production-order/data-form';

describe('production order input handling', () => {
  it('renders empty and zero textbox values without changing the model', () => {
    const element = document.createElement('div');
    const onChange = jasmine.createSpy('onChange');

    ReactDOM.render(React.createElement(TextboxReact, { value: null, onChange }), element);
    expect(element.querySelector('input').value).toBe('');
    ReactDOM.render(React.createElement(TextboxReact, { value: 0, onChange }), element);
    expect(element.querySelector('input').value).toBe('0');
    expect(onChange).not.toHaveBeenCalled();

    ReactDOM.unmountComponentAtNode(element);
  });

  it('searches after binding an unchanged empty autocomplete value', () => {
    const autocomplete = new Autocomplete(document.createElement('div'));
    autocomplete.editorValue = '';
    autocomplete.value = null;
    autocomplete.loader = jasmine.createSpy('loader').and.returnValue(Promise.resolve([]));

    autocomplete.bind();
    autocomplete.editorValue = 'GREIGE';
    autocomplete.editorValueChanged();

    expect(autocomplete.loader).toHaveBeenCalledWith('GREIGE', null, null);
  });

  it('does not search when a selected autocomplete value is displayed', () => {
    const autocomplete = new Autocomplete(document.createElement('div'));
    autocomplete.editorValue = '';
    autocomplete.value = { Name: 'GREIGE' };
    autocomplete.text = 'Name';
    autocomplete.loader = jasmine.createSpy('loader').and.returnValue(Promise.resolve([]));

    autocomplete.bind();
    autocomplete.editorValueChanged();

    expect(autocomplete.editorValue).toBe('GREIGE');
    expect(autocomplete.loader).not.toHaveBeenCalled();
  });

  it('searches if the user types before a programmatic input change is observed', () => {
    const autocomplete = new Autocomplete(document.createElement('div'));
    autocomplete.value = { Name: 'OLD' };
    autocomplete.text = 'Name';
    autocomplete.loader = jasmine.createSpy('loader').and.returnValue(Promise.resolve([]));

    autocomplete.bind();
    autocomplete.editorValue = 'GREIGE';
    autocomplete.editorValueChanged();

    expect(autocomplete.loader).toHaveBeenCalledWith('GREIGE', null, null);
  });

  it('handles a missing order type without reading its name', () => {
    const form = new DataForm(null, null, null);
    form.data = { Id: 1 };

    expect(() => form.OrderTypeChanged(undefined)).not.toThrow();
    form.data.OrderType = {};
    expect(() => form.OrderTypeChanged(null)).not.toThrow();
  });

  it('keeps the previous order type filter when its value is cleared', () => {
    const form = new DataForm(null, null, null);
    form.data = { Id: 1, OrderType: { Name: 'YARN DYED' } };

    form.OrderTypeChanged(null);

    expect(form.filterOrder).toEqual({ Unit: 'DYEING' });
    expect(form.printing).toBe(true);
  });

  it('does not format a missing product as a dash', () => {
    const form = new DataForm(null, null, null);

    expect(form.product({ ProductNumber: null, ProductName: null })).toBe('');
    expect(form.product({ ProductNumber: '123', ProductName: 'GREIGE' })).toBe('123 - GREIGE');
  });

  it('reports a sales contract with a missing description', (done) => {
    const form = new DataForm(null, null, null);
    form.data = { Uom: { Unit: 'MTR' } };
    spyOn(console, 'warn');

    form.SalesContractChanged({ SalesContractNo: 'SO-123' }).then(() => {
      expect(console.warn).toHaveBeenCalled();
      done();
    }).catch(done.fail);
  });

  it('reads a sales contract description without requesting a missing currency', (done) => {
    const form = new DataForm(null, null, null);
    form.data = { Uom: { Unit: 'MTR' } };

    form.SalesContractChanged({ SalesContractNo: 'SO-123', Description: 'GREIGE-120' }).then(() => {
      expect(form.data.MaterialFinish).toBe('GREIGE-120');
      expect(form.data.FinishWidth).toBe('120');
      done();
    }).catch(done.fail);
  });
});
