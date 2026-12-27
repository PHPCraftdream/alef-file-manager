import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

/** What went wrong. */
export class Notices extends AppComponent {
  /** Shows the failure of the application and the action that did not work out. */
  render() {
    const store = this.resolve(appToken);
    const { error, notice } = this.useCarburetor(store);
    return (
      <>
        {error && <p role="alert" className="error-text">{error}</p>}
        {notice && (
          <div role="alert" className="notice-bar">
            <span className="notice-text">{this.translate(notice.key, { code: notice.code })}</span>
            <button type="button" className="link-button" onClick={store.dismiss}>{this.translate('dismiss')}</button>
          </div>
        )}
      </>
    );
  }
}
