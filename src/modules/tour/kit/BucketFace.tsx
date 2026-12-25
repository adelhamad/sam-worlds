// What makes a sort group a hungry little box: two eyes peeking over the lid.
// The mouth is the drop area itself (kitFx.css). It opens for ANY card that
// comes near and gulps ANY card, so it never hints whether a group is right.
export function BucketEyes() {
  return <span className="kx-eyes" aria-hidden="true"><i /><i /></span>;
}
