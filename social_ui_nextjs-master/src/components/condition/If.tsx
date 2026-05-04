interface IProps {
  Then?;
  Else?;
  condition;
  destroyed?: boolean;
}

export function If(props: IProps) {
  const { condition, Then, Else, destroyed = true } = props;
  if (destroyed) return condition ? Then : Else || '';
  else {
    return (
      <>
        <div className={condition ? 'block' : 'hidden'}>{Then}</div>
        <div className={!condition ? 'block' : 'hidden'}>{Else}</div>
      </>
    );
  }
}
