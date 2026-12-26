import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { BacktestExample } from '../../core/models/case-study.model';

@Component({
  selector: 'app-backtest-example',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './backtest-example.component.html',
  styleUrl: './backtest-example.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BacktestExampleComponent {
  readonly example = input.required<BacktestExample>();
  readonly slippage = linkedSignal(() => this.example().slippagePercent);
  readonly caption = computed(() => {
    const data = this.example();
    const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    return data.caption.replaceAll('{spend}', dollars.format(data.spend))
      .replaceAll('{buy}', dollars.format(data.buyPrice))
      .replaceAll('{sell}', dollars.format(data.sellPrice))
      .replaceAll('{fee}', data.feePercent + '%');
  });

  readonly result = computed(() => {
    const { spend, buyPrice, sellPrice, feePercent } = this.example();
    const slip = this.slippage() / 100;
    const afterFee = 1 - feePercent / 100;
    // Slippage raises the buy fill and lowers the sale fill. Both incur a fee.
    const quantity = spend * afterFee / (buyPrice * (1 + slip));
    const proceeds = quantity * sellPrice * (1 - slip) * afterFee;
    const gross = spend * sellPrice / buyPrice - spend;
    const net = proceeds - spend;
    return { gross, impact: gross - net, net };
  });
}
