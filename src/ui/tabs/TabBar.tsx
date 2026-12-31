import { bind } from '@react-carburetor/core';
import { settingsToken } from '#src/stores/settings/settingsToken.ts';
import { tabsToken } from '#src/stores/tabs/tabsToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { IconButton } from '#src/ui/common/IconButton.tsx';
import { TabItem } from './TabItem.tsx';

/** The open tabs. */
export class TabBar extends AppComponent {
  /** Draws the tabs, the button for one more and the one that splits the shown tab. */
  render() {
    const { order, tabs, active } = this.useCarburetor(this.resolve(tabsToken));
    const split = (tabs[active]?.panes.length ?? 0) > 1;
    const { sidebar } = this.useCarburetor(this.resolve(settingsToken));
    return (
      <div className="tab-bar">
        <div role="tablist" aria-label={this.translate('tabs')} className="tab-strip">
          {order.map(this.renderTab)}
        </div>
        <IconButton icon="plus" label={this.translate('newTab')} onClick={this.resolve(tabsToken).duplicate} />
        <IconButton icon="search" label={this.translate('search')} onClick={this.search} />
        {!tabs[active]?.page && (
          <IconButton icon={split ? 'maximize' : 'split'} label={this.translate(split ? 'unsplit' : 'split')}
            onClick={this.resolve(tabsToken).split} />
        )}
        {!sidebar && (
          <IconButton icon="gear" label={this.translate('settings')} onClick={this.resolve(tabsToken).openSettings} />
        )}
      </div>
    );
  }

  /** Searches from the shown folder. */
  @bind
  private search(): void {
    this.resolve(tabsToken).openSearch(this.resolve(settingsToken).getData().search);
  }

  /** One tab of the strip. */
  @bind
  private renderTab(id: string) {
    return <TabItem key={id} id={id} />;
  }
}
