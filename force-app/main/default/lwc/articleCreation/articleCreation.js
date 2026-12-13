import { LightningElement } from 'lwc';

export default class ArticleCreation extends LightningElement {
    descriptionValue = '';
    subjectValue = '';
    formats = [
        'font',
        'size',
        'bold',
        'italic',
        'underline',
        'strike',
        'list',
        'indent',
        'align',
        'link',
        'image',
        'clean',
        'table',
        'header',
        'color',
        'background',
        'code',
        'code-block'
    ];

    // renderCallback() {
    //   }

    handleChangeValue(event) {
        const name = event.target.dataset.name;
        const value = event.target.value;

        if (name == 'subject') {
            this.subjectValue = value;
        } else if (name == 'description') {
            this.descriptionValue = value;
            const container = this.template.querySelector('.content');
            container.innerHTML = this.descriptionValue;
        }
    }
}