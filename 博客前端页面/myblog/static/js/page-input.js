// 页面编辑页模板套用功能
$(document).ready(function() {
    // 初始化套用模板按钮
    $('#apply-template-btn').click(function() {
        openTemplateSelectModal();
    });

    // 加载页面模板列表
    function loadPageTemplates() {
        let templateList = JSON.parse(localStorage.getItem('templateList')) || [];
        let pageTemplates = templateList.filter(template => template.type === 'page');
        let templateSelectList = $('#template-select-list');
        templateSelectList.empty();

        if (pageTemplates.length === 0) {
            templateSelectList.html('<div class="item">暂无页面模板</div>');
            return;
        }

        pageTemplates.forEach(template => {
            let templateItem = `
                <div class="item">
                    <div class="content">
                        <a class="header" onclick="selectTemplate('${template.id}')">${template.name}</a>
                        <div class="meta">
                            <span>${template.type === 'article' ? '文章模板' : template.type === 'comment' ? '评论模板' : '页面模板'}</span>
                            <span>${new Date(template.createdAt).toLocaleString()}</span>
                        </div>
                        <div class="description">
                            <p>${template.content.substring(0, 100)}${template.content.length > 100 ? '...' : ''}</p>
                        </div>
                        <div class="extra">
                            ${template.variables.map(v => `<span class="ui tiny label">${v.key}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
            templateSelectList.append(templateItem);
        });
    }

    // 打开模板选择模态框
    window.openTemplateSelectModal = function() {
        loadPageTemplates();
        $('#template-select-modal').modal('show');
    }

    // 关闭模板选择模态框
    window.closeTemplateSelectModal = function() {
        $('#template-select-modal').modal('hide');
    }

    // 选择模板
    window.selectTemplate = function(templateId) {
        let templateList = JSON.parse(localStorage.getItem('templateList')) || [];
        let template = templateList.find(t => t.id === templateId);

        if (template) {
            window.selectedTemplate = template;
            openVariableReplaceModal();
        }

        closeTemplateSelectModal();
    }

    // 打开变量替换模态框
    window.openVariableReplaceModal = function() {
        if (!window.selectedTemplate) return;

        let variableForm = $('#variable-form');
        variableForm.empty();

        window.selectedTemplate.variables.forEach(variable => {
            let variableField = `
                <div class="field">
                    <label for="${variable.key}">${variable.key}（${variable.desc}）</label>
                    <input type="text" id="${variable.key}" placeholder="请输入${variable.desc}" required>
                </div>
            `;
            variableForm.append(variableField);
        });

        // 初始化日期选择器
        $('.datepicker').calendar({
            type: 'date',
            formatter: {
                date: function(date, settings) {
                    if (!date) return '';
                    return moment(date).format('YYYY-MM-DD');
                }
            }
        });

        $('#variable-replace-modal').modal('show');
    }

    // 关闭变量替换模态框
    window.closeVariableReplaceModal = function() {
        $('#variable-replace-modal').modal('hide');
        window.selectedTemplate = null;
    }

    // 预览模板内容
    window.previewTemplate = function() {
        if (!window.selectedTemplate) return;

        let content = window.selectedTemplate.content;
        let variables = window.selectedTemplate.variables;

        // 替换变量
        variables.forEach(variable => {
            let value = $('#' + variable.key).val();
            if (value) {
                // 转义HTML标签
                value = escapeHtml(value);
                content = content.replace(new RegExp(`{{${variable.key}}}`, 'g'), value);
            }
        });

        $('#template-preview').html(content);
    }

    // 转义HTML标签
    function escapeHtml(text) {
        let div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 应用模板
    window.applyTemplate = function() {
        if (!window.selectedTemplate) return;

        let content = window.selectedTemplate.content;
        let variables = window.selectedTemplate.variables;

        // 验证所有变量是否都已填写
        let allFilled = true;
        variables.forEach(variable => {
            let value = $('#' + variable.key).val();
            if (!value) {
                $('#' + variable.key).parent().addClass('error');
                allFilled = false;
            } else {
                $('#' + variable.key).parent().removeClass('error');
            }
        });

        if (!allFilled) {
            alert('请填写所有变量值');
            return;
        }

        // 替换变量
        variables.forEach(variable => {
            let value = $('#' + variable.key).val();
            // 转义HTML标签
            value = escapeHtml(value);
            content = content.replace(new RegExp(`{{${variable.key}}}`, 'g'), value);
        });

        // 获取编辑器实例
        let editor = editormd('md-content');
        if (editor) {
            // 获取当前编辑器内容
            let currentContent = editor.getMarkdown();
            // 如果有内容，添加分隔符
            if (currentContent) {
                content = currentContent + '\n\n---模板内容开始---\n\n' + content;
            }
            // 设置编辑器内容
            editor.setMarkdown(content);
        }

        closeVariableReplaceModal();

        // 显示成功提示
        $('.ui.success.message').html('模板已成功套用').show();
        setTimeout(function() {
            $('.ui.success.message').hide();
        }, 3000);
    }

    // 监听变量输入变化，实时预览
    $('#variable-form').on('input', 'input', function() {
        previewTemplate();
    });
});