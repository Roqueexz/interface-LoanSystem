class Juros {
  calcularSimples(
    valorEmprestimo: number,
    taxaJuros: number,
    parcelas: number
  ) {
    const jurosTotal =
      valorEmprestimo * (taxaJuros / 100) * parcelas;

    const valorFinal =
      valorEmprestimo + jurosTotal;

    const valorParcela =
      valorFinal / parcelas;

    return {
      jurosTotal,
      valorFinal,
      valorParcela,
    };
  }

  calcularCompostos(
    valorEmprestimo: number,
    taxaJuros: number,
    parcelas: number
  ) {
    const valorFinal =
      valorEmprestimo *
      Math.pow(
        1 + taxaJuros / 100,
        parcelas
      );

    const jurosTotal =
      valorFinal - valorEmprestimo;

    const valorParcela =
      valorFinal / parcelas;

    return {
      jurosTotal,
      valorFinal,
      valorParcela,
    };
  }
  preverParcelas(valor: number, taxa: number, quantidade: number, tipo: string) {
    if (quantidade < 1 || valor <= 0) return { valorParcela: 0, ultimaParcela: 0, total: 0 };
    const { valorFinal } = tipo === 'simples'
      ? this.calcularSimples(valor, taxa, quantidade)
      : this.calcularCompostos(valor, taxa, quantidade);
    const centavos = Math.round(valorFinal * 100);
    let base = Math.round(centavos / quantidade);
    if (centavos - base * (quantidade - 1) < 1) base = Math.floor(centavos / quantidade);
    return { valorParcela: base / 100, ultimaParcela: (centavos - base * (quantidade - 1)) / 100, total: centavos / 100 };
  }
}

export default new Juros();