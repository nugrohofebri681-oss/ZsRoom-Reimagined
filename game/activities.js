const stories = [
  ['The house after rain', 'By late afternoon, the tiles held the shape of the rain. Zila pushed open the shutters and waited for the first bird to return to the frangipani.'],
  ['The blue ferry', 'The ferry left before sunrise. From the upper deck, the lights of the harbor looked like tiny beads on a dark thread.'],
  ['Mango season', 'At the market the mangoes were wrapped in yesterday’s news. Biskut sniffed the paper bag, then took possession of it.']
];
const letter = 'Zila, there’s pandan tea in the kitchen. I left a note in the travel trunk too. Meet me by the pool when the light starts to fade. — Zs';

export function activities(api) {
  const {show, flag, setFlag, tell, period, sound, collect, playPose} = api;
  function read(title = 'A quiet chapter', index = 0) {
    const [chapter, text] = stories[index];
    show(title, chapter + ' — ' + text, [['Next chapter', () => read(title, (index + 1) % stories.length)]]);
  }
  function memory() {
    const pattern = Array.from({length: 4}, () => Math.floor(Math.random() * 3));
    const colors = ['Amber', 'Jade', 'Rose'];
    const buttons = colors.map((color, i) => [color, () => enter(i)]);
    let step = 0;
    const start = () => show('Garden lights', 'Remember the order. ' + pattern.map(i => colors[i]).join(' · '), [['Ready', () => show('Garden lights', 'Repeat the four lights in order.', buttons)]]);
    function enter(choice) {
      if (choice !== pattern[step]) return show('Garden lights', 'The lights went out. Try following the sequence again.', [['Show sequence', start]]);
      step++;
      if (step === pattern.length) {
        collect('garden-light', 'Amber garden charm');
        show('Garden lights', 'All four lights are glowing. The amber charm is in your satchel.', [['New sequence', memory]]);
      } else {
        show('Garden lights', 'Lights matched ' + step + ' of ' + pattern.length, buttons);
      }
    }
    start();
  }
  function gallery(i = 0) {
    const pictures = [
      ['Window light', 'Late sun across the bedroom.', api.sceneArt('bedroom', 'window')],
      ['The writing desk', 'A little room for ideas.', api.sceneArt('bedroom', 'desk')],
      ['Biskut', 'A sunny corner claimed early.', api.sceneArt('bedroom', 'cat')]
    ];
    const [title, copy, art] = pictures[i];
    show(title, copy, [['Next photograph', () => gallery((i + 1) % pictures.length)]], art);
  }
  function desk() {
    show('Writing desk', 'An open notebook, a brass lamp and a letter waiting by the laptop.', [
      ['Read', () => read()],
      ['Open letter', () => {setFlag('letter', true); show('Letter from Zs', letter);}],
      ['Write a page', () => {
        setFlag('pages', (flag('pages') || 0) + 1);
        show('Notebook', 'Pages written today ' + flag('pages'), [['Back to desk', desk]]);
      }],
      ['Browse gallery', () => gallery()],
      ['Play Garden lights', memory],
      ['Play a melody', () => {sound(true); tell('A short piano melody fills the room.');}]
    ]);
  }
  function cat() {
    show('Biskut', flag('cat-fed') ? 'Biskut curls up, full and content.' : 'Biskut nudges your hand and looks toward the treat tin.', [
      ['Pet Biskut', () => {setFlag('cat-pet', true); show('Biskut', 'A purr rises, then settles into a steady rumble.', [['Back', cat]]);}],
      ['Give a treat', () => {setFlag('cat-fed', true); cat();}]
    ]);
  }
  function kettle() {
    const brewed = flag('tea-ready');
    show('Pandan tea', brewed ? 'Steam curls above the cup.' : 'Fresh pandan leaves and a kettle sit on the counter.', brewed ?
      [['Drink tea', () => {setFlag('tea-ready', false); playPose('drink'); show('Pandan tea', 'The first sip tastes faintly of vanilla.');}]] :
      [['Brew tea', () => {setFlag('tea-ready', true); sound(); kettle();}]]);
  }
  function choice(title, intro, key, options) {
    show(title, flag(key) ? 'Selected ' + flag(key) : intro, options.map(option => [option, () => {
      setFlag(key, option);
      choice(title, intro, key, options);
    }]));
  }

  return (hotspot) => {
    const {action, id, label, behavior} = hotspot;
    switch (action) {
      case 'sit': tell('Use a movement key or Stand up to leave your seat.'); break;
      case 'desk': desk(); break;
      case 'letter': setFlag('letter', true); show('Letter from Zs', letter); break;
      case 'reading': read(label); break;
      case 'sleep':
        show('Rest for a while', 'The room is quiet. When would you like to wake?', [
          ['At dawn', () => {period('Dawn'); api.close(); tell('First light reaches the bedroom.');}],
          ['After sunset', () => {period('Night'); api.close(); tell('Night has fallen over the residence.');}]
        ]); break;
      case 'lamp':
        setFlag('lamp-off', !flag('lamp-off')); tell(flag('lamp-off') ? 'The bedside lamp is off.' : 'The bedside lamp glows.'); break;
      case 'wardrobe':
        choice('Wardrobe', 'Pick a ribbon for the outfit journal.', 'ribbon', ['Rose ribbon', 'Ivory ribbon']); break;
      case 'vanity':
        choice('Vanity', 'Choose a perfume for the afternoon.', 'perfume', ['Frangipani', 'Sandalwood', 'Jasmine']); break;
      case 'window':
        show('At the window', 'Light moves across the leaves beyond the shutters.', [['Watch the sunset', () => {period('Sunset'); api.close(); tell('The light settles into amber.');}]]); break;
      case 'curtain':
        setFlag('curtains-closed', !flag('curtains-closed')); tell(flag('curtains-closed') ? 'The curtains soften the light.' : 'Sunlight spills through the window.'); break;
      case 'cat': cat(); break;
      case 'plant':
        setFlag(id + '-watered', true); tell('The soil darkens as it takes up the water.'); break;
      case 'collect':
        collect('travel-note', 'Note from the blue ferry'); show('Travel trunk', 'Beneath a stack of books is a postcard from the coast. It is now in your satchel.'); break;
      case 'kettle': kettle(); break;
      case 'cook':
        show('Breakfast counter', flag('toast') ? 'Coconut toast is cooling on the plate.' : 'Bread and coconut jam are ready on the board.',
          flag('toast') ? [['Eat toast', () => {setFlag('toast', false); show('Breakfast counter', 'Warm toast and sweet coconut.');}]] :
            [['Make toast', () => {setFlag('toast', true); tell('The toast is ready.'); api.close();}]]); break;
      case 'pool':
        show('Pool terrace', 'Sunlight breaks into ribbons on the water.', [
          ['Watch the water', () => {api.close(); tell('The water catches the last light.');}],
          ['Take a photograph', () => {collect('pool-photo', 'Pool at sunset'); api.close(); tell('Photograph added to your satchel.');}]
        ]); break;
      case 'dialogue': show(label, flag('letter') ? 'Zs: You found my letter. Did Biskut leave you any room by the window?' : 'Zs: I left a letter on your writing desk. There’s tea in the kitchen.'); break;
      case 'game': memory(); break;
      default: show(label, behavior ?? 'You take a moment to look more closely.');
    }
  };
}
