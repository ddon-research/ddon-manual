/*
*
* JavaScript Document js/customForm.js
*
*/

/* ===================================================================================================
*
* custumSelect
*
=================================================================================================== */
$.fn.custumSelect = function(str,callback){
	var my = $(this);
	if(!str){str='';}
	var mySelect =  $(this).find('select');
	var decElement='';
	decElement += '<div class="_parts_form_select_dec"><div class="dec"><div class="selected_wrap">';
	decElement += '<div class="inr_left"></div><div class="inr_right"></div><div class="selected"><p><span>'+ str +'</span></p></div><div class="pulldown"></div>';
	decElement += '</div></div></div>';
	my.append(decElement);
	
	my.css({'position':'relative'});
	mySelect.addClass('customSelect');
	
	mySelect.change(function(){
		$(this).find('option:selected').each(function () {
			$(this).parent().parent().find('.selected p span').html($(this).text());
			try{
				callback($(this)[0].value);
			}catch(e){}
		});
	});
	
	mySelect.focusin(function(e){
		$(this).parent().find('.selected_wrap').addClass("active");
	});
	
	mySelect.focusout(function(e){
		$(this).parent().find('.selected_wrap').removeClass("active");
	});
	
	$(this).find('option:selected').each(function () {
		$(this).parent().parent().find('.selected p span').html($(this).text());
	});
}

/* ===================================================================================================
*
* custumSelectBtn
*
=================================================================================================== */
$.fn.custumSelectBtn = function(callback){
	var my       = $(this);
	var id       = $(this)[0].id;
	var myList   = $('#'+id+' li');
	var mySelect = $('#'+id+' li input');
	var btn_all  = $('.li_all');
	var btn_unall= $('.li_unall');
	
	var elm = '<div class="dec_checkbox"></div>';
	myList.each(function(index, element) {
		$(element).append(elm);
	});
	
	mySelect.each(function(index, element) {
		$(element).custumSelectBtnChild();
	});	
	
	btn_all.click(function(){
		var flag;
		if($('.li_all .dec_checkbox').hasClass('active')){ flag = true;}
		else {flag = false;}
		mySelect.each(function(index, element) {
			if(flag){
				$(element).prop('checked', false); 
				$(element).parent().find('.form_jobIcon').removeClass('active');
				$(element).parent().find('.dec_checkbox').removeClass('active');
				$('.li_all .dec_checkbox').removeClass('active');
			}
			else{
				$(element).prop('checked', true);
				$('.li_all .dec_checkbox').addClass('active');
				$('.li_unall .dec_checkbox').removeClass('active');
				$(element).parent().find('.form_jobIcon').addClass('active');
				$(element).parent().find('.dec_checkbox').addClass('active');
			}
		});
	});
	
	btn_unall.click(function(){
		var flag;
		if($('.li_unall .dec_checkbox').hasClass('active')){ flag = true;}
		else {flag = false;}
		
		if(flag){
			$('.li_unall .dec_checkbox').removeClass('active');
		}
		else{
			$('.li_unall .dec_checkbox').addClass('active');
			$('.li_all .dec_checkbox').removeClass('active');
			
			mySelect.each(function(index, element) {
				$(element).prop('checked', false);
				$(element).parent().find('.form_jobIcon').removeClass('active');
				$(element).parent().find('.dec_checkbox').removeClass('active');
			});
		}
		
	});
}
$.fn.custumSelectBtnChild = function(){
	var my       = $(this);
	my.change(function(){
		if(my.is(':checked')){
			my.parent().find('.form_jobIcon').addClass('active');
			my.parent().find('.dec_checkbox').addClass('active');
			$('.li_unall .dec_checkbox').removeClass('active');
		}
		else{
			my.parent().find('.form_jobIcon').removeClass('active');
			my.parent().find('.dec_checkbox').removeClass('active');
			$('.li_all .dec_checkbox').removeClass('active');
		}
	});
	
	
	
}






$.fn.textAreaCounter = function(callback){
	$(this).each(function(index, element){
		$(element).parent().append('<p class="txtCount"><span>'+ $(this).val().length +'</span>/100</p>');
		
		var stage  = $(element).parent();
		var target = $(element).parent().find('p').find('span');
		var _this  = $(this);
		var timer;
		
		if($(this).val().length>= 100){target.addClass('red');}
		
		
		$(element).focus(function(){
			timer = setInterval(function(){
				var n = _this.val().length;
				target.html(n);
				
				if(n >= 100){target.addClass('red');}
				else{
					if(target.hasClass('red')){
						target.removeClass('red');
					}
				}
				
			},100);
			
		});
		
		$(element).blur(function(){
			clearInterval(timer);
		});
		
		
		
		
	});
}








