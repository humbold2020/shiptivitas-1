import React from 'react';
import Card from './Card';
import './Swimlane.css';

export default class Swimlane extends React.Component {
  scrollbar = React.createRef();

  componentDidMount() {
    this.updateScrollbar();
    window.addEventListener('resize', this.updateScrollbar);
    this.scrollbar.current.addEventListener('wheel', this.wheelOnBar, { passive: false });
  }

  componentDidUpdate() {
    this.updateScrollbar();
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.updateScrollbar);
    this.scrollbar.current.removeEventListener('wheel', this.wheelOnBar);
  }

  updateScrollbar = () => {
    const lane = this.props.dragulaRef.current;
    const bar = this.scrollbar.current;
    const height = lane.clientHeight;
    bar.hidden = lane.scrollHeight <= height;
    if (!bar.hidden) {
      // A newly visible scrollbar can make card titles wrap.
      bar.max = lane.scrollHeight - height;
      bar.value = lane.scrollTop;
      bar.style.setProperty('--thumb-size', Math.max(32, height * height / lane.scrollHeight) + 'px');
    }
  };

  // The bar is outside Dragula's card list, so forward wheel input over it.
  wheelOnBar = event => {
    if (event.ctrlKey || !event.deltaY) return;
    const lane = this.props.dragulaRef.current;
    const unit = [1, 16, lane.clientHeight][event.deltaMode];
    event.preventDefault();
    lane.scrollTop += event.deltaY * unit;
  };

  render() {
    const cards = this.props.clients.map(client => {
      return (
        <Card
          key={client.id}
          id={client.id}
          name={client.name}
          description={client.description}
          status={client.status}
        />
      );
    })
    return (
      <div className="Swimlane-column">
        <div className="Swimlane-title">{this.props.name}</div>
        <div className="Swimlane-body">
          <div className="Swimlane-dragColumn" ref={this.props.dragulaRef}
               onScroll={event => { this.scrollbar.current.value = event.currentTarget.scrollTop; }}>
            {cards}
          </div>
          <input className="Swimlane-scrollbar" type="range" min="0"
                 aria-label={`Scroll ${this.props.name}`} ref={this.scrollbar}
                 onChange={event => { this.props.dragulaRef.current.scrollTop = event.target.valueAsNumber; }} />
        </div>
      </div>);
  }

}
