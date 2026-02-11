// src/utils/masks.js

export const maskCPF = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

export const maskCNPJ = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

export const maskPhone = (value) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .replace(/(-\d{4})\d+?$/, '$1');
};

export const maskCurrency = (value) => {
  let v = value.replace(/\D/g, '');
  v = (v / 100).toFixed(2) + '';
  v = v.replace('.', ',');
  v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  return v; // Retorna sem R$ para facilitar calculos, adicione R$ no front
};

export const maskPlate = (value) => {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
};

export const maskRenavam = (value) => {
  return value.replace(/\D/g, '').slice(0, 11);
};

export const maskKM = (value) => {
  return value.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const unmaskMoney = (value) => {
  if(!value) return 0;
  return parseFloat(value.toString().replace(/\./g, '').replace(',', '.'));
}