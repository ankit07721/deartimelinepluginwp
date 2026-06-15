jQuery(document).ready(function ($) {
    "use strict";

    // --- REPEATER LOGIC ---
    const $repeaterContainer = $('#tsp-repeater-rows');
    const $addRowBtn = $('#tsp-add-row-btn');

    function initDatePicker($elements) {
        if (typeof flatpickr !== 'undefined') {
            $elements.flatpickr({
                dateFormat: "Y-m-d",
                disableMobile: true,
                theme: "light"
            });
        }
    }

    // Initialize the first row
    initDatePicker($('.dearti-datepicker'));

    $addRowBtn.on('click', function () {
        const $firstRow = $repeaterContainer.find('.tsp-repeater-row').first();
        const $newRow = $firstRow.clone();

        // Clear inputs
        $newRow.find('input, textarea').val('');

        // Remove existing flatpickr instance if cloned
        if ($newRow.find('.dearti-datepicker').get(0)._flatpickr) {
            $newRow.find('.dearti-datepicker').get(0)._flatpickr.destroy();
        }

        // Add remove button if it doesn't have one
        if ($newRow.find('.tsp-remove-row-btn').length === 0) {
            $newRow.append('<button type="button" class="tsp-remove-row-btn" style="position:absolute; top:10px; right:10px; background:#fee2e2; color:#ef4444; border:none; border-radius:50%; width:24px; height:24px; cursor:pointer; font-size:12px; font-weight:bold; display:flex; align-items:center; justify-content:center;">&times;</button>');
        }

        $repeaterContainer.append($newRow);

        // Init datepicker on the new row
        initDatePicker($newRow.find('.dearti-datepicker'));
    });

    $(document).on('click', '.tsp-remove-row-btn', function () {
        $(this).closest('.tsp-repeater-row').remove();
    });

    // --- AJAX EVENT CREATION ---
    $('#tsp-add-event-form').on('submit', function (e) {
        e.preventDefault();
        const $form = $(this);
        const $status = $('#tsp-form-status');
        const formData = new FormData(this);

        formData.append('action', 'dearti_create_event');
        formData.append('security', dearti_ajax.nonce);

        $status.text('Publishing Events...').css('color', '#4f46e5');
        $form.find('button').prop('disabled', true).css('opacity', '0.5');

        $.ajax({
            url: dearti_ajax.ajax_url,
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                if (response.success) {
                    $status.text(response.data).css('color', '#22c55e');
                    setTimeout(() => location.reload(), 1500);
                } else {
                    $status.text(response.data).css('color', '#ef4444');
                    $form.find('button').prop('disabled', false).css('opacity', '1');
                }
            },
            error: function () {
                $status.text('Connection error.').css('color', '#ef4444');
                $form.find('button').prop('disabled', false).css('opacity', '1');
            }
        });
    });

    // Simple close logic for the Add New Event modal
    $(document).on('click', '#tsp-add-modal-overlay, .tsp-close-btn', function (e) {
        if (e.target === this || $(e.target).hasClass('tsp-close-btn')) {
            $(this).closest('.tsp-modal-overlay').fadeOut(300);
        }
    });

    // --- SCROLL REVEAL ANIMATION ---
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                $(entry.target).addClass('is-visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    $('.tsp-reveal').each(function () {
        revealObserver.observe(this);
    });

    $(document).on('keydown', function (e) {
        if (e.key === 'Escape' && $('.tsp-modal-overlay:visible').length) {
            $('.tsp-modal-overlay:visible').fadeOut(300);
        }
    });

    // --- ADMIN IMAGE SELECTOR ---
    let dearti_media_frame;
    $(document).on('click', '#dearti_select_image', function (e) {
        e.preventDefault();

        // If the frame already exists, open it.
        if (dearti_media_frame) {
            dearti_media_frame.open();
            return;
        }

        // Create the media frame.
        dearti_media_frame = wp.media({
            title: 'Select Featured Image',
            button: { text: 'Use this image' },
            multiple: false
        });

        // When an image is selected, run a callback.
        dearti_media_frame.on('select', function () {
            const attachment = dearti_media_frame.state().get('selection').first().toJSON();
            $('#dearti_image_id').val(attachment.id);
            $('#dearti-image-preview').html('<img src="' + attachment.url + '" style="width:100%; height:auto;">');
            $('#dearti_remove_image').show();
        });

        // Finally, open the modal.
        dearti_media_frame.open();
    });

    $(document).on('click', '#dearti_remove_image', function (e) {
        e.preventDefault();
        $('#dearti_image_id').val('');
        $('#dearti-image-preview').html('<span class="dashicons dashicons-format-image" style="font-size: 40px; width: 40px; height: 40px; color: #94a3b8;"></span>');
        $(this).hide();
    });
});
