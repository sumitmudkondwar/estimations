import React from 'react';

export function BackButton({onClick,label='Back to home'}) {
  return React.createElement('button',{
    type:'button',className:'secondary-button back-button',onClick
  },
    React.createElement('span',{className:'back-button-arrow','aria-hidden':true},'←'),
    React.createElement('span',null,label)
  );
}
