const spaces = [
  {title:'Piscina com mural', area:'Ao ar livre', text:'Água azul e peixes pintados ao longo do muro.', ids:['35','37-2','29','30','31-1','32','33','36-2','36-3']},
  {title:'Jardim do pátio', area:'Ao ar livre', text:'Arbustos floridos e caminhos de pedra junto à piscina.', ids:['36-1','31','34','34-3','35-2','36']},
  {title:'Varanda coberta', area:'Área coberta', text:'Vigas de madeira e um banco para descansar à sombra.', ids:['35-1','33-2','34-2','30-1','32-2','31-3','32-1']},
  {title:'Balcão da cozinha', area:'Convivência', text:'Uma abertura para o pátio, com azulejos azuis e brancos.', ids:['31-2','35-3','37-1']},
  {title:'Churrasqueira', area:'Área interna', text:'Churrasqueira de tijolos, fogão e bancada de granito.', ids:['37','33-1','34-1']}
];
const $ = selector => document.querySelector(selector);
const imagePath = id => 'assets/vista-' + id + '.jpeg';
const wrap = (index, length) => (index % length + length) % length;
const heroSpaces = [spaces[0],spaces[2],spaces[4]];
let heroIndex = 0;
function moveHero(step) {
  heroIndex = wrap(heroIndex + step, heroSpaces.length);
  const item = heroSpaces[heroIndex];
  $('#hero-photo').src = imagePath(item.ids[0]);
  $('#hero-photo').alt = item.title;
  $('#hero-title').textContent = item.title;
  $('#hero-count').textContent = '0' + (heroIndex + 1) + ' / 03';
}
$('#hero-prev').onclick = () => moveHero(-1);
$('#hero-next').onclick = () => moveHero(1);

const allPhotos = spaces.flatMap(space => space.ids.map(id => ({id,title:space.title})));
let photos = allPhotos, photoIndex = 0;
function movePhoto(step) {
  photoIndex = wrap(photoIndex + step, photos.length);
  const photo = photos[photoIndex];
  $('#photo').src = imagePath(photo.id);
  $('#photo').alt = photo.title;
  $('#gal-title').textContent = photo.title;
  $('#count').textContent = (photoIndex+1) + ' / ' + photos.length;
}
function openGallery(list) {
  photos = list;
  photoIndex = 0;
  movePhoto(0);
  $('#gallery').showModal();
}
document.querySelectorAll('.all').forEach(button => button.onclick = () => openGallery(allPhotos));
$('#prev').onclick = () => movePhoto(-1);
$('#next').onclick = () => movePhoto(1);
function onArrows(event, move) {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
}
$('#gallery').onkeydown = event => onArrows(event, movePhoto);
document.querySelectorAll('[data-close]').forEach(button => button.onclick = () => button.closest('dialog').close());
$('#watch').onclick = () => {
  $('#player').showModal();
  $('video').play().catch(() => {});
};
$('#player').onclose = () => $('video').pause();

const deck = $('#deck');
let active = 0, dragged = false, startX = null;
const tiles = spaces.map((space,index) => {
  const tile = document.createElement('button');
  tile.className = 'tile';
  tile.innerHTML = '<img draggable="false" alt="" src="' + imagePath(space.ids[0]) + '"><label>' + space.area + '</label><span class="copy"><strong>' + space.title + '</strong>' + space.text + '</span>';
  tile.setAttribute('aria-label', 'Ver fotos de ' + space.title);
  tile.onclick = () => {
    if (dragged) return;
    if (index !== active) return select(index);
    openGallery(allPhotos.filter(photo => photo.title === space.title));
  };
  deck.append(tile);
  return tile;
});
function select(index) {
  active = wrap(index, spaces.length);
  tiles.forEach((tile,i) => {
    const offset = wrap(i - active + 2, spaces.length) - 2;
    tile.style.setProperty('--offset',offset);
    tile.style.setProperty('--distance',Math.abs(offset));
    tile.classList.toggle('current', offset === 0);
    tile.tabIndex = offset === 0 ? 0 : -1;
  });
  $('#status').textContent = (active+1) + ' / ' + spaces.length;
}
select(0);
$('#back').onclick = () => select(active-1);
$('#ahead').onclick = () => select(active+1);
deck.onkeydown = event => onArrows(event, step => {select(active+step);tiles[active].focus()});
deck.onpointerdown = event => {startX = event.clientX;dragged = false};
window.addEventListener('pointerup', event => {
  if (startX === null) return;
  const distance = event.clientX - startX;
  startX = null;
  if (Math.abs(distance) < 35) return;
  dragged = true;
  select(active + (distance < 0 ? 1 : -1));
  setTimeout(() => {dragged = false}, 200);
});
window.addEventListener('pointercancel', () => {startX = null});

