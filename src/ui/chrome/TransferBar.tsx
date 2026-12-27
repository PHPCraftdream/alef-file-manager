import { transferToken } from '#src/stores/transfer/transferToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** The running paste and the way to stop it. */
export class TransferBar extends AppComponent {
  /** Draws nothing while there is no paste. */
  render() {
    const store = this.resolve(transferToken);
    const { transfer } = this.useCarburetor(store);
    if (!transfer) return null;
    const { operation, name, index, total, percent } = transfer;
    return (
      <div className="transfer-group">
        <output className="transfer-text">
          {this.translate(operation === 'cut' ? 'moving' : 'copying', { name, index: index + 1, total })}
          {percent !== null && <span dir="ltr" className="status-text"> {percent}%</span>}
        </output>
        <button type="button" className="link-button" onClick={store.cancel}>{this.translate('cancel')}</button>
      </div>
    );
  }
}
